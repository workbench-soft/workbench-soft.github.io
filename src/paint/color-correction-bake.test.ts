import { describe, expect, it, vi } from 'vitest';
import { canBakeCorrection, prepareCorrectionBake } from './engine/color-correction-bake';
import { stack } from './color-correction-composition-project-fixture';

function fixture() {
  const pixels = Uint8ClampedArray.from([100, 60, 40, 255]);
  const context = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: pixels.slice() })),
    putImageData: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
  const makeCanvas = vi.fn(() => ({ width: 1, height: 1, getContext: () => context }) as unknown as HTMLCanvasElement);
  const original = makeCanvas();
  const layer = {
    id: 1,
    layerKey: '1'.repeat(32),
    name: 'Layer',
    visible: true,
    locked: false,
    opacity: 0.5,
    blend: 'multiply' as const,
    canvas: original,
    colorCorrection: stack(),
  };
  return {
    before: { width: 1, height: 1, revision: Symbol(), layers: [layer], activeId: 1, compositionCorrection: stack() },
    makeCanvas,
    original,
  };
}

describe('explicit correction baking', () => {
  it('rejects hidden or locked targets and protected composition layers before allocating', async () => {
    const f = fixture();
    for (const patch of [{ visible: false }, { locked: true }]) {
      const before = { ...f.before, layers: [{ ...f.before.layers[0], ...patch }] };
      for (const target of ['layer', 'composition'] as const) {
        expect(canBakeCorrection(before, target)).toBe(false);
        await expect(prepareCorrectionBake(before, target, f.makeCanvas, () => {})).rejects.toThrow('unavailable');
      }
    }
    expect(f.makeCanvas).toHaveBeenCalledOnce();
  });

  it('creates a replacement raster without altering layer identity, blending or composition recipes', async () => {
    const f = fixture();
    const { next, display } = await prepareCorrectionBake(f.before, 'layer', f.makeCanvas, () => {});
    expect(next.layers[0]).toMatchObject({
      id: 1,
      layerKey: f.before.layers[0].layerKey,
      opacity: 0.5,
      blend: 'multiply',
    });
    expect(next.layers[0].canvas).not.toBe(f.original);
    expect(next.layers[0].colorCorrection).toBeUndefined();
    expect(next.compositionCorrection).toBe(f.before.compositionCorrection);
    expect(display).not.toBe(next.layers[0].canvas);
    expect(f.before.layers[0].canvas).toBe(f.original);
    expect(f.before.layers[0].colorCorrection).toEqual(stack());
  });

  it('flattens only after staging, preserves original snapshots, and checks the revision', async () => {
    const f = fixture();
    const { next, display } = await prepareCorrectionBake(f.before, 'composition', f.makeCanvas, () => {});
    expect(next.layers).toHaveLength(1);
    expect(next.layers[0]).toMatchObject({ opacity: 1, blend: 'source-over', canvas: display });
    expect(next.layers[0].colorCorrection).toBeUndefined();
    expect(next.compositionCorrection).toBeUndefined();
    expect(f.before.layers[0].canvas).toBe(f.original);
    expect(f.before.compositionCorrection).toEqual(stack());
    await expect(
      prepareCorrectionBake(f.before, 'composition', f.makeCanvas, () => {
        throw new Error('Stale revision');
      }),
    ).rejects.toThrow('Stale revision');
  });
});
