// Wave Stats: how big a day's "wave" was. Simple on purpose — every thing finished that day
// counts as 1: each completed task, completed quest, journal entry and finished focus
// session. No caps. Levels: calm 0–1 · low 2–3 · mid 4–5 · high 6–9 · tsunami 10+.
// Mirrored on the client in client/src/utils/waves.ts (waveLevel thresholds only).

const COUNTED = ['tasks', 'quests', 'journal', 'sessions'];

function scoreDay(day) {
  return COUNTED.reduce((sum, key) => sum + Math.max(0, day[key] || 0), 0);
}

function waveLevel(score) {
  if (score >= 10) return 'tsunami';
  if (score >= 6) return 'high';
  if (score >= 4) return 'mid';
  if (score >= 2) return 'low';
  return 'calm';
}

module.exports = { scoreDay, waveLevel, COUNTED };
