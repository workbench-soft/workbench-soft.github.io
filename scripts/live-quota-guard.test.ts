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

test('runs just after midnight UTC, before the new day has any writes', () => {
  // GitHub starts the 21:30 sweep hours late, so it often lands in the next day.
  const early = Date.parse('2026-12-09T01:44:00Z');
  assert.deepEqual(liveTestsAllowed(days(null), early), { today: '2026-12-09', rows: 0, run: true });
  assert.equal(liveTestsAllowed(days(maxRowsBeforeLiveTests), early).run, false);
  const unknown = days(null).map((day) => ({ ...day, rowsWritten: null }));
  assert.equal(liveTestsAllowed(unknown, early).run, false);
  assert.equal(liveTestsAllowed(null, early).run, false);
});
