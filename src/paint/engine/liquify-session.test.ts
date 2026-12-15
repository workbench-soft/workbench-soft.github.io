import { describe, expect, it } from 'vitest';
import type { LiquifyDab } from './liquify-dab.js';
import { sourceRaster } from './liquify-test-fixture.js';
import { createLiquifySession, type LiquifyCommitPatch, type LiquifyPatch } from './liquify-session.js';

const brush: LiquifyDab = {
  center: { x: 96.5, y: 48.5 },
  delta: { x: 6, y: 0 },
  size: 32,
  strength: 1,
  feather: 0.5,
  mode: 'push',
};

function setup(source = sourceRaster()) {
  const preview = source.data.slice();
  const patches: LiquifyCommitPatch[] = [];
  const write = ({ region: r, data }: LiquifyPatch) => {
    for (let y = 0; y < r.h; y++) {
      preview.set(data.subarray(y * r.w * 4, (y + 1) * r.w * 4), ((r.y + y) * source.canvas.width + r.x) * 4);
    }
  };
  const session = createLiquifySession(source, write);
  const apply = () => session.apply((patch) => patches.push(patch));
  return { source, preview, patches, session, apply };
}

describe('Liquify multi-dab session', () => {
  it('compares the original, resumes the same warp and emits one set of reversible patches', () => {
    const { source, preview, patches, session, apply } = setup();
    const original = source.data.slice();
    session.dab(brush);
    session.dab(brush);
    const result = preview.slice();
    expect(result).not.toEqual(original);
    session.setBefore(true);
    expect(preview).toEqual(original);
    expect(session.dab(brush)).toBeNull();
    expect(apply()).toBe(patches.length);
    expect(patches.length).toBeGreaterThan(0);
    expect(preview).toEqual(result);
    const recovered = original.slice();
    for (const { region: r, before, after } of patches) {
      expect(r.w).toBeLessThanOrEqual(64);
      expect(r.h).toBeLessThanOrEqual(64);
      expect(before).not.toEqual(after);
      for (let y = 0; y < r.h; y++) {
        const offset = ((r.y + y) * source.canvas.width + r.x) * 4;
        expect(original.subarray(offset, offset + r.w * 4)).toEqual(before.subarray(y * r.w * 4, (y + 1) * r.w * 4));
        recovered.set(after.subarray(y * r.w * 4, (y + 1) * r.w * 4), offset);
      }
    }
    expect(recovered).toEqual(result);
    expect(source.data).toEqual(original);
    expect(source.maxRead).toBeLessThanOrEqual(4096);
    expect(apply()).toBe(0);
    expect(session.dab(brush)).toBeNull();
  });

  it('cancels disjoint strokes without emitting a commit', () => {
    const { source, preview, session, apply } = setup();
    session.dab(brush);
    session.dab({ ...brush, center: { x: 8.5, y: 90.5 } });
    expect(preview).not.toEqual(source.data);
    session.setBefore(true);
    session.setBefore(false);
    session.cancel();
    expect(preview).toEqual(source.data);
    expect(apply()).toBe(0);
  });

  it('does not commit reconstructed or byte-identical results', () => {
    const reconstructed = setup();
    reconstructed.session.dab(brush);
    reconstructed.session.dab({ ...brush, mode: 'reconstruct', size: 70, feather: 0 });
    expect(reconstructed.preview).toEqual(reconstructed.source.data);
    expect(reconstructed.apply()).toBe(0);
    const flat = setup(sourceRaster(() => [20, 30, 40, 255]));
    flat.session.dab(brush);
    expect(flat.preview).toEqual(flat.source.data);
    expect(flat.apply()).toBe(0);
  });
});
