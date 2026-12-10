import assert from 'node:assert/strict';
import { test } from 'node:test';
import { minBurnRows, projectDailyRows } from './live-quota-burn.ts';

const at = (time: string) => Date.parse(`2026-12-10T${time}Z`);

test('projects an early burst past the daily limit', () => {
  assert.deepEqual(projectDailyRows(30_000, at('06:00:00')), { projected: 120_000, burning: true });
});

test('stays quiet at a steady rate under the limit', () => {
  assert.deepEqual(projectDailyRows(40_000, at('12:00:00')), { projected: 80_000, burning: false });
});

test('waits for two hours and enough rows before projecting', () => {
  assert.equal(projectDailyRows(9_000, at('01:00:00')).projected, null);
  assert.equal(projectDailyRows(minBurnRows - 1, at('03:00:00')).projected, null);
  assert.equal(projectDailyRows(null, at('12:00:00')).burning, false);
});
