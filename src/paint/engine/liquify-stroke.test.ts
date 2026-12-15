import { describe, expect, it } from 'vitest';
import type { LiquifyDab } from './liquify-dab.js';
import { createLiquifySession, type LiquifyPatch } from './liquify-session.js';
import { createLiquifyStrokeInput, type LiquifyBrush } from './liquify-stroke.js';
import { sourceRaster } from './liquify-test-fixture.js';

const brush: LiquifyBrush = { size: 32, strength: 0.7, feather: 0.5, mode: 'push' };
const start = { x: 64.5, y: 48.5 };

function record(points: number[]) {
  const seen: LiquifyDab[] = [];
  const input = createLiquifyStrokeInput(
    (dab) => {
      seen.push(dab);
      return null;
    },
    () => true,
  );
  input.begin(start, brush);
  for (const x of points) input.move({ x, y: start.y });
  input.finish();
  return seen;
}

describe('Liquify pointer stroke input', () => {
  it('resamples dense and sparse drags identically and flushes the short final movement', () => {
    const sparse = record([91.5]);
    const dense = record([66.5, 70.5, 72.5, 78.5, 80.5, 83.5, 88.5, 91.5]);
    expect(sparse).toEqual(dense);
    expect(sparse.map((dab) => dab.delta.x)).toEqual([0, 8, 8, 8, 3]);
    expect(sparse.every((dab) => dab.delta.y === 0)).toBe(true);
  });

  it('captures stroke settings, discards pending movement and rejects unavailable input', () => {
    let available = true;
    const seen: LiquifyDab[] = [];
    const input = createLiquifyStrokeInput(
      (dab) => {
        seen.push(dab);
        return { x: 0, y: 0, w: 1, h: 1 };
      },
      () => available,
    );
    const settings: LiquifyBrush = { ...brush, mode: 'pucker' };
    input.begin(start, settings);
    settings.mode = 'bloat';
    input.move({ x: 67.5, y: start.y });
    expect(input.finish()?.w).toBe(1);
    expect(seen[1].mode).toBe('pucker');
    expect(seen[1].delta.x).toBe(3);
    expect(input.finish()).toBeNull();
    input.begin(start, brush);
    input.move({ x: 67.5, y: start.y });
    input.discard();
    expect(input.finish()).toBeNull();
    const count = seen.length;
    available = false;
    expect(input.begin(start, brush)).toBeNull();
    expect(input.move({ x: 90, y: 48 })).toBeNull();
    expect(seen).toHaveLength(count);
  });

  it('does not warp a stationary push and flushes pending movement when applying', () => {
    const writes: LiquifyPatch[] = [];
    const session = createLiquifySession(sourceRaster(), (patch) => writes.push(patch));
    expect(session.stroke.begin(start, brush)).toBeNull();
    expect(session.stroke.finish()).toBeNull();
    expect(writes).toHaveLength(0);
    session.stroke.begin(start, brush);
    session.stroke.move({ x: 67.5, y: start.y });
    expect(writes).toHaveLength(0);
    expect(session.apply(() => {})).toBeGreaterThan(0);
    expect(writes).toHaveLength(1);
    expect(session.stroke.begin(start, brush)).toBeNull();
  });

  it('finishes the pending stroke before comparison and rejects edits in Before', () => {
    const writes: LiquifyPatch[] = [];
    const session = createLiquifySession(sourceRaster(), (patch) => writes.push(patch));
    session.stroke.begin(start, brush);
    session.stroke.move({ x: 67.5, y: start.y });
    session.setBefore(true);
    expect(writes.length).toBeGreaterThan(1);
    expect(session.stroke.begin(start, brush)).toBeNull();
    expect(session.stroke.move({ x: 88.5, y: start.y })).toBeNull();
    session.setBefore(false);
    session.cancel();
    expect(session.apply(() => {})).toBe(0);
  });
});
