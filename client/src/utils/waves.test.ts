import assert from 'node:assert/strict';
import { test } from 'node:test';

import { averageLevel, waveLevel } from './waves.ts';

test('no days → calm', () => {
  assert.deepEqual(averageLevel([]), { score: 0, level: 'calm' });
});

test('the week is the average count per day: 10, 10, 1 → 7 → high', () => {
  assert.deepEqual(averageLevel([{ score: 10 }, { score: 10 }, { score: 1 }]), { score: 7, level: 'high' });
});

test('client thresholds match the server: 2 low, 4 mid, 6 high, 10 tsunami', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 9, 10].map(waveLevel), ['calm', 'calm', 'low', 'low', 'mid', 'mid', 'high', 'high', 'tsunami']);
});
