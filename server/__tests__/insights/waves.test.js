process.env.SUPABASE_URL = 'https://fake.supabase.co';
jest.mock('../../lib/supabaseClient', () => require('../helpers/fakeSupabase').clientModule);

const request = require('supertest');
const fake = require('../helpers/fakeSupabase');
const { makeApp } = require('../helpers/makeApp');
const { scoreDay, waveLevel } = require('../../lib/waves');

const zero = { tasks: 0, quests: 0, journal: 0, sessions: 0 };

describe('scoreDay counts everything finished that day', () => {
  test('an empty day scores 0', () => expect(scoreDay(zero)).toBe(0));
  test('each task, quest, journal entry and focus session is +1', () => {
    expect(scoreDay({ tasks: 2, quests: 1, journal: 1, sessions: 0 })).toBe(4);
    expect(scoreDay({ tasks: 3, quests: 3, journal: 2, sessions: 2 })).toBe(10);
  });
  test('no caps: a big day keeps counting', () => {
    expect(scoreDay({ ...zero, tasks: 25 })).toBe(25);
  });
});

describe('waveLevel boundaries (2 · 4 · 6 · 10)', () => {
  test.each([
    [0, 'calm'], [1, 'calm'], [2, 'low'], [3, 'low'], [4, 'mid'], [5, 'mid'], [6, 'high'], [9, 'high'], [10, 'tsunami'], [30, 'tsunami'],
  ])('%i → %s', (score, level) => expect(waveLevel(score)).toBe(level));
});

describe('GET /api/insights/waves', () => {
  const app = makeApp('/api/insights', require('../../routes/insights'));
  const USER = 'user-waves';
  const auth = { Authorization: `Bearer ${USER}` };
  beforeEach(() => fake.reset());

  test('no data → 7 calm days ending on the requested local day', async () => {
    const res = await request(app).get('/api/insights/waves?days=7&end=2026-11-28&tz=480').set(auth);
    expect(res.status).toBe(200);
    expect(res.body.waves).toHaveLength(7);
    expect(res.body.waves.every((w) => w.level === 'calm' && w.score === 0)).toBe(true);
    expect(res.body.waves[6].date).toBe('2026-11-28');
  });

  test('counts sessions, tasks, quests and journal on the local day', async () => {
    fake.table('time_logs').push(
      { user_id: USER, duration_seconds: 3600, ended_at: '2026-11-27T20:00:00.000Z', activity_name: 'Study' },
      { user_id: USER, duration_seconds: 3600, ended_at: '2026-11-28T03:00:00.000Z', activity_name: 'Code' },
    );
    fake.table('tasks').push({ user_id: USER, status: 'done', completed_at: '2026-11-28T01:00:00.000Z' });
    fake.table('quests').push({ user_id: USER, is_completed: true, date: '2026-11-28', is_active: true });
    fake.table('journal_entries').push({ user_id: USER, created_at: '2026-11-27T23:00:00.000Z', mood: 'good' });
    const res = await request(app).get('/api/insights/waves?days=7&end=2026-11-28&tz=480').set(auth);
    const today = res.body.waves[6];
    expect(today).toMatchObject({ date: '2026-11-28', focusSeconds: 7200, sessions: 2, tasks: 1, quests: 1, journal: 1 });
    // 2 sessions + 1 task + 1 quest + 1 journal = 5 → mid
    expect(today.score).toBe(5);
    expect(today.level).toBe('mid');
  });
});
