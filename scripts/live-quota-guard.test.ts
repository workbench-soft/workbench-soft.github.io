import assert from 'node:assert/strict';
import { test } from 'node:test';
import { liveTestsAllowed, maxRowsBeforeLiveTests } from './live-quota-guard.ts';

const now = Date.parse('2026-12-09T21:30:00Z');
const days = (rowsWritten: number | null) => [
  { date: '2026-12-08', rowsWritten: 101_910 },
  { date: '2026-12-09', rowsWritten },
];

test('runs live tests while today stays under the limit', () => {
  assert.deepEqual(liveTestsAllowed(days(12_000), now), { today: '2026-12-09', rows: 12_000, run: true });
});

test('skips live tests once today reaches the limit', () => {
  assert.equal(liveTestsAllowed(days(maxRowsBeforeLiveTests), now).run, false);
});

test('skips live tests when analytics are missing', () => {
  assert.equal(liveTestsAllowed(null, now).run, false);
  assert.equal(liveTestsAllowed(days(null), now).run, false);
  assert.equal(liveTestsAllowed([{ date: '2026-12-08', rowsWritten: 0 }], now).run, false);
});
