/** Client mirror of server/lib/waves.js's level thresholds (pure; unit-tested). A day's score
 * is simply how many things were finished: tasks, quests, journal entries, focus sessions. */
export type WaveLevelName = 'calm' | 'low' | 'mid' | 'high' | 'tsunami';

export function waveLevel(score: number): WaveLevelName {
  if (score >= 10) return 'tsunami';
  if (score >= 6) return 'high';
  if (score >= 4) return 'mid';
  if (score >= 2) return 'low';
  return 'calm';
}

/** The week's overall tide: the average count per day, rounded, and its level. */
export function averageLevel(days: { score: number }[]): { score: number; level: WaveLevelName } {
  if (days.length === 0) return { score: 0, level: 'calm' };
  const score = Math.round(days.reduce((sum, d) => sum + d.score, 0) / days.length);
  return { score, level: waveLevel(score) };
}
