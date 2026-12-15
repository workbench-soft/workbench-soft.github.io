import { expect, it } from 'vitest';
import { createLiquifyField } from './liquify-field.js';
import { createLiquifySession, type LiquifyPatch } from './liquify-session.js';
import type { LiquifyBrush } from './liquify-stroke.js';
import { sourceRaster } from './liquify-test-fixture.js';

const brush: LiquifyBrush = { mode: 'push', size: 32, strength: 1, feather: 0.5 };
const start = { x: 56.5, y: 48.5 };
const end = { x: 146.5, y: 48.5 };

function setup() {
  const source = sourceRaster();
  const preview = source.data.slice();
  const writes: LiquifyPatch[] = [];
  const session = createLiquifySession(source, ({ region, data }) => {
    writes.push({ region, data });
    for (let y = 0; y < region.h; y++) {
      const offset = ((y + region.y) * source.canvas.width + region.x) * 4;
      preview.set(data.subarray(y * region.w * 4, (y + 1) * region.w * 4), offset);
    }
  });
  return { source, preview, session, writes };
}

it('restores a canceled multi-tile drag without discarding earlier finished strokes', () => {
  const { source, preview, session, writes } = setup();
  session.stroke.begin(start, brush);
  session.stroke.move({ x: 72.5, y: 48.5 });
  session.stroke.finish();
  const prior = preview.slice();
  expect(prior).not.toEqual(source.data);
  session.stroke.begin(start, brush);
  session.stroke.move(end);
  expect(preview).not.toEqual(prior);
  writes.length = 0;
  session.stroke.discard();
  expect(preview).toEqual(prior);
  expect(writes.length).toBeGreaterThan(1);
  expect(writes.every(({ region }) => region.w <= 64 && region.h <= 64)).toBe(true);
  expect(session.stroke.finish()).toBeNull();
  session.setBefore(true);
  expect(preview).toEqual(source.data);
  session.setBefore(false);
  expect(preview).toEqual(prior);
  expect(session.apply(() => {})).toBeGreaterThan(0);
});

it('rolls back a canceled radial press without producing commit patches', () => {
  const { source, preview, session } = setup();
  session.stroke.begin(start, { ...brush, mode: 'bloat' });
  expect(preview).not.toEqual(source.data);
  session.stroke.discard();
  expect(preview).toEqual(source.data);
  expect(
    session.apply(() => {
      throw new Error('Unexpected commit');
    }),
  ).toBe(0);
});

it('restores deleted and newly created edge tiles with exact prior float values', () => {
  const field = createLiquifyField(65, 65);
  field.set(64, 64, { x: 1.25, y: -0.5 });
  field.journal.begin();
  field.set(64, 64, { x: 0, y: 0 });
  field.set(64, 64, { x: 3, y: 4 });
  field.set(0, 0, { x: 2, y: 1 });
  expect(field.journal.discard()).toEqual([
    { x: 64, y: 64, w: 1, h: 1 },
    { x: 0, y: 0, w: 64, h: 64 },
  ]);
  expect(field.get(64, 64)).toEqual({ x: 1.25, y: -0.5 });
  expect(field.get(0, 0)).toEqual({ x: 0, y: 0 });
  expect(field.tileCount).toBe(1);
  expect(field.journal.discard()).toEqual([]);
});
