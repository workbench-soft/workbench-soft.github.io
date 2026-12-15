import assert from 'node:assert/strict';
import { it } from 'vitest';
import { createLiquifyPreviewViewport } from './liquify-preview-viewport.js';
import { imagePoint } from '../engine/viewport-geometry.js';

function fixture() {
  const frames: unknown[] = [];
  const viewport = createLiquifyPreviewViewport({ width: 800, height: 400 }, (view) => frames.push(view));
  viewport.resize({ width: 424, height: 224 });
  return { viewport, frames };
}
const touch = (pointerId: number, x: number, y: number) => ({ pointerId, x, y });

it('fits on resize and retains the image center at manual zoom', () => {
  const { viewport, frames } = fixture();
  assert.deepEqual(viewport.state, { x: 12, y: 12, zoom: 0.5 });
  viewport.resize({ width: 224, height: 424 });
  assert.deepEqual(viewport.state, { x: 12, y: 162, zoom: 0.25 });
  viewport.zoom(1);
  const center = imagePoint({ x: 112, y: 212 }, viewport.state, viewport.state.zoom);
  viewport.resize({ width: 424, height: 224 });
  assert.deepEqual(imagePoint({ x: 212, y: 112 }, viewport.state, viewport.state.zoom), center);
  assert.equal(viewport.state.zoom, 1);
  const count = frames.length;
  viewport.resize({ width: 424, height: 224 });
  viewport.resize({ width: 0, height: 0 });
  assert.equal(frames.length, count);
});

it('keeps the pinch anchor fixed and rebases on finger changes', () => {
  const { viewport, frames } = fixture();
  const anchor = imagePoint({ x: 212, y: 112 }, viewport.state, viewport.state.zoom);
  viewport.navigate([touch(7, 162, 112), touch(4, 262, 112)]);
  const count = frames.length;
  viewport.navigate([touch(4, 262, 112), touch(7, 162, 112)]);
  assert.equal(frames.length, count);
  viewport.navigate([touch(4, 322, 122), touch(7, 122, 122)]);
  assert.equal(viewport.state.zoom, 1);
  assert.deepEqual(imagePoint({ x: 222, y: 122 }, viewport.state, viewport.state.zoom), anchor);
  const prior = viewport.state;
  viewport.navigate([touch(7, 122, 122)]);
  assert.deepEqual(viewport.state, prior);
  viewport.navigate([touch(7, 132, 142)]);
  assert.deepEqual(viewport.state, { ...prior, x: prior.x + 10, y: prior.y + 20 });
  viewport.navigate([touch(7, 132, 142), touch(8, 300, 40)]);
  const after = viewport.state;
  viewport.navigate([]);
  viewport.navigate([touch(9, 90, 80), touch(10, 250, 80)]);
  assert.deepEqual(viewport.state, after);
});

it('constrains pan and zoom and ignores invalid inputs', () => {
  const { viewport } = fixture();
  viewport.zoom(Infinity);
  viewport.pan(NaN, 10);
  assert.equal(viewport.state.zoom, 0.5);
  viewport.zoom(1e6);
  assert.equal(viewport.state.zoom, 8);
  viewport.pan(1e9, -1e9);
  assert.equal(viewport.state.x, 392);
  assert.equal(viewport.state.y, 32 - 400 * 8);
  viewport.zoom(0.000001);
  assert.equal(viewport.state.zoom, 0.01);
  viewport.fit();
  assert.deepEqual(viewport.state, { x: 12, y: 12, zoom: 0.5 });
});
