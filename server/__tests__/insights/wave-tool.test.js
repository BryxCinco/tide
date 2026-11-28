process.env.SUPABASE_URL = 'https://fake.supabase.co';
jest.mock('../../lib/supabaseClient', () => require('../helpers/fakeSupabase').clientModule);
jest.mock('../../lib/embeddingPipeline', () => ({
  upsertEmbedding: jest.fn(async () => {}),
  deleteEmbedding: jest.fn(async () => {}),
  buildTaskContent: () => '',
  buildJournalContent: () => '',
}));

const fake = require('../helpers/fakeSupabase');
const { toolHandlers, tools } = require('../../lib/tools');

const USER = 'user-wave-tool';
beforeEach(() => fake.reset());

test('getWaveStats is offered to the model', () => {
  const names = tools.map((t) => t.function.name);
  expect(names).toContain('getWaveStats');
});

test('getWaveStats reports 7 local days, the week average and how many more for the next level today', async () => {
  const now = new Date();
  const recent = new Date(now.getTime() - 60 * 1000).toISOString();
  fake.table('tasks').push({ user_id: USER, status: 'done', completed_at: recent }, { user_id: USER, status: 'done', completed_at: recent });
  fake.table('journal_entries').push({ user_id: USER, created_at: recent, mood: 'good' });
  const res = await toolHandlers.getWaveStats({ userId: USER, timezone: 'Asia/Manila' });
  expect(res.days).toHaveLength(7);
  expect(res.today).toMatchObject({ count: 3, level: 'low', nextLevel: 'mid', needed: 1 });
  expect(typeof res.weekAverage).toBe('number');
  expect(res.levels).toMatch(/2/);
});
