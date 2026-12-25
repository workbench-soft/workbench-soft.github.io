import assert from 'node:assert/strict';
import test from 'node:test';
import { startupMisses, summarizeStartup } from './paint-perf-startup-report.mjs';

const sample = (reactMs) => ({
  timing: { firstPaintMs: 90, largestPaintMs: 120, editorMs: 110, reactMs, longTaskMs: 10 },
});
const transfers = { scriptKB: 244, styleKB: 14 };

test('one slow start in 20 stays under the p95 limit', () => {
  const summary = summarizeStartup([...Array.from({ length: 19 }, () => sample(180)), sample(9000)]);
  assert.deepEqual(startupMisses(1, summary, transfers), []);
});

test('slow React controls and a larger download fail', () => {
  const summary = summarizeStartup(Array.from({ length: 20 }, () => sample(7000)));
  assert.deepEqual(startupMisses(4, summary, { scriptKB: 300, styleKB: 14 }), [
    '4x reactMs p95 7000 over 6000',
    'scriptKB 300 over 270',
  ]);
});
