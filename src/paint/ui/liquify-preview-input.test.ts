import assert from 'node:assert/strict';
import { it } from 'vitest';
import { previewInputFixture, sample } from './liquify-preview-input-fixture.js';

it('maps scaled pen samples in order and flushes the final point before releasing capture', () => {
  const { input, calls, frames, brush } = previewInputFixture();
  assert.equal(input.down(sample(7, 'pen')), 'draw');
  input.move(sample(8, 'pen', 100));
  input.move({ ...sample(7, 'pen', 50, 45), getCoalescedEvents: () => [{ clientX: 40, clientY: 42 }] });
  assert.equal(frames.size, 1);
  assert.deepEqual(calls, [
    ['capture', 7],
    ['begin', { x: 80, y: 80 }, brush],
  ]);
  input.end(sample(7, 'pen', 200, 50));
  assert.deepEqual(calls.slice(2), [
    ['move', { x: 120, y: 88 }],
    ['move', { x: 160, y: 100 }],
    ['move', { x: 400, y: 120 }],
    ['finish'],
    ['release', 7],
  ]);
  assert.equal(frames.size, 0);
  input.lostCapture(7);
  assert.equal(calls.at(-1)?.[0], 'release');
});

it('hands a second touch to navigation, discarding queued and painted input', () => {
  const { input, calls, frames, tick } = previewInputFixture();
  assert.equal(input.down(sample(1, 'touch')), 'draw');
  input.move(sample(1, 'touch', 45));
  tick();
  input.move(sample(1, 'touch', 60));
  assert.equal(input.down(sample(2, 'touch')), 'navigate');
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 1]]);
  assert.equal(frames.size, 0);
  input.end(sample(1, 'touch'));
  assert.equal(input.down(sample(3, 'mouse')), 'ignore');
  input.move(sample(2, 'touch', 70));
  input.end(sample(2, 'touch'));
  assert.equal(input.down(sample(3, 'mouse')), 'draw');
});

it('does not let a palm touch interrupt pen input and cancels unexpected capture loss', () => {
  const { input, calls, frames } = previewInputFixture();
  input.down(sample(4, 'pen'));
  assert.equal(input.down(sample(9, 'touch')), 'ignore');
  input.move(sample(4, 'pen', 50));
  input.lostCapture(4);
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 4]]);
  assert.equal(frames.size, 0);
  assert.equal(input.down(sample(5)), 'draw');
  input.end(sample(5), true);
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 5]]);
});

it('ignores unavailable, secondary and outside presses and cancels disabled queued work', () => {
  const { input, state, calls, tick, geometry } = previewInputFixture();
  state.enabled = false;
  assert.equal(input.down(sample()), 'ignore');
  state.enabled = true;
  assert.equal(input.down(sample(1, 'mouse', 30, 40, 2)), 'ignore');
  assert.equal(input.down(sample(1, 'mouse', 9, 40)), 'ignore');
  geometry.width = 0;
  assert.equal(input.down(sample()), 'ignore');
  geometry.width = 100;
  assert.deepEqual(calls, []);
  input.down(sample());
  input.move(sample(1, 'mouse', 50));
  state.enabled = false;
  tick();
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 1]]);
});

it('reports capture and move errors and resets ownership for another stroke', () => {
  const { input, state, errors, calls, tick } = previewInputFixture();
  state.failCapture = true;
  assert.equal(input.down(sample()), 'ignore');
  state.failCapture = false;
  assert.equal(input.down(sample()), 'draw');
  state.failMove = true;
  input.move(sample(1, 'mouse', 50));
  tick();
  assert.equal(errors.length, 2);
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 1]]);
  state.failMove = false;
  assert.equal(input.down(sample(2)), 'draw');
  input.reset();
  input.reset();
  assert.deepEqual(calls.slice(-2), [['discard'], ['release', 2]]);
});
