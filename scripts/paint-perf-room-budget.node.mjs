import assert from 'node:assert/strict';
import test from 'node:test';
import { roomBudgetMisses } from './paint-perf-room-budget.mjs';

const report = () => ({
  presence: { messageBytes: 3312, perPeerKBPerSecond: 532, delivered: 1, latencyMs: { p95: 9 } },
  flood: [{ relayed: 120, allowed: 126 }],
  strokes: { wireBytesPerPixelByte: 1.35, deliveredMs: { p95: 60 } },
  retryMs: { p95: 8 },
  replay: [{ documentMB: 5.82, coldStateMs: { p95: 500 }, rebuildMs: { p95: 8 } }],
});

test('measured values pass', () => assert.deepEqual(roomBudgetMisses(report()), []));

test('each limit reports its own miss', () => {
  const slow = report();
  slow.flood[0].relayed = 1000;
  slow.presence.delivered = 0.5;
  slow.strokes.wireBytesPerPixelByte = 4;
  slow.replay[0].coldStateMs.p95 = 2500;
  assert.deepEqual(roomBudgetMisses(slow), [
    'presence delivered 0.5 under 0.95',
    'relayed flood messages 1000 over 126',
    'stroke wire ratio 4 over 1.4',
    'replay p95 ms at 5.82 MB 2500 over 2000',
  ]);
});
