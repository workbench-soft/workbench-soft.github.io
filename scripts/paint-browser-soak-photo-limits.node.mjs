import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPhotoSession, limits } from './paint-browser-soak-photo-limits.mjs';

const rounds = (value) => Array.from({ length: 40 }, (_, round) => value(round));
const steady = {
  pssMB: rounds(() => 900),
  heapMB: rounds(() => 7),
  nodes: rounds(() => 1500),
  listeners: rounds(() => 2200),
  firstFrames: { p95: 3 },
  lastFrames: { p95: 3 },
};
const missed = (change) => checkPhotoSession({ ...steady, ...change }).misses.map((miss) => miss.split(' ')[0]);

test('a steady session passes, also with 1 high sample', () => {
  assert.deepEqual(missed({}), []);
  assert.deepEqual(missed({ pssMB: rounds((round) => (round === 39 ? 1100 : 900)) }), []);
});

test('a session without process memory checks the page only', () => {
  assert.equal(checkPhotoSession({ ...steady, pssMB: rounds(() => null) }).measured.pssMB, undefined);
});

test('a lost 8 MP picture per round is growth', () => {
  assert.ok(missed({ pssMB: rounds((round) => 400 + round * 32) }).includes('pssGrowthMB'));
});

test('kept page objects and slower frames are misses', () => {
  assert.deepEqual(missed({ heapMB: rounds((round) => 6 + round * 0.12) }), ['heapGrowthMB']);
  assert.deepEqual(missed({ listeners: rounds((round) => 2200 + round * 4) }), ['listenerGrowth']);
  assert.deepEqual(missed({ lastFrames: { p95: 3 * 4 } }), ['frameRatio']);
  assert.ok(missed({ lastFrames: { p95: limits.frameP95Ms + 1 } }).includes('frameP95Ms'));
});
