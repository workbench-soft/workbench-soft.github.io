import { describe, expect, it, vi } from 'vitest';
import { prepareCompositionCorrection } from './engine/color-correction-composition';
import { defaultAdvancedCorrection } from './engine/color-correction-recipe';
import { renderColorCorrection } from './engine/color-correction-raster';
import { type CorrectionStack } from './engine/color-correction-stack';

function recipe() {
  const settings = defaultAdvancedCorrection();
  settings.values.exposure = 1.5;
  return settings;
}
function stack(enabled = true): CorrectionStack {
  return { version: 3, records: [{ id: '11111111111111111111111111111111', enabled, recipe: recipe() }] };
}

function fixture() {
  const bottom = {} as HTMLCanvasElement;
  const top = {} as HTMLCanvasElement;
  const hidden = {} as HTMLCanvasElement;
  const composite = Uint8ClampedArray.from([135, 60, 95, 255]);
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: composite.slice() })),
    putImageData: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
  };
  const surface = { width: 0, height: 0, getContext: () => ctx } as unknown as HTMLCanvasElement;
  const layers = [
    { canvas: bottom, visible: true, opacity: 1, blend: 'source-over' as const },
    { canvas: hidden, visible: false, opacity: 1, blend: 'source-over' as const },
    { canvas: top, visible: true, opacity: 0.5, blend: 'source-over' as const },
  ];
  return { layers, ctx, surface, composite, bottom, top };
}

describe('P25 whole visible composition rendering', () => {
  it('adjusts the composed pixels after visible layers are blended without touching sources', async () => {
    const f = fixture();
    const result = await prepareCompositionCorrection(
      f.layers,
      { width: 1, height: 1 },
      stack(),
      () => f.surface,
      () => {},
    );
    expect(result).toBe(f.surface);
    expect(f.ctx.drawImage.mock.calls).toEqual([
      [f.bottom, 0, 0, 1, 1, 0, 0, 1, 1],
      [f.top, 0, 0, 1, 1, 0, 0, 1, 1],
    ]);
    expect(f.ctx.getImageData).toHaveBeenCalledOnce();
    expect(f.ctx.putImageData).toHaveBeenCalledExactlyOnceWith(
      { data: renderColorCorrection(f.composite, recipe()) },
      0,
      0,
    );
    expect(f.composite).toEqual(Uint8ClampedArray.from([135, 60, 95, 255]));
    expect(f.layers.map((layer) => layer.opacity)).toEqual([1, 1, 0.5]);
    expect(f.ctx.getImageData.mock.invocationCallOrder[0]).toBeGreaterThan(
      f.ctx.drawImage.mock.invocationCallOrder[1]!,
    );
  });

  it('skips pixel reads for disabled records and validates before allocation', async () => {
    const f = fixture();
    const factory = vi.fn(() => f.surface);
    await prepareCompositionCorrection(f.layers, { width: 1, height: 1 }, stack(false), factory, () => {});
    expect(f.ctx.getImageData).not.toHaveBeenCalled();
    expect(f.ctx.putImageData).not.toHaveBeenCalled();
    factory.mockClear();
    await expect(
      prepareCompositionCorrection(f.layers, { width: 9000, height: 9000 }, stack(), factory, () => {}),
    ).rejects.toThrow('Invalid composition correction dimensions.');
    await expect(
      prepareCompositionCorrection(f.layers, { width: 1, height: 1 }, { version: 3, records: [] }, factory, () => {}),
    ).rejects.toThrow('Invalid correction stack length.');
    expect(factory).not.toHaveBeenCalled();
  });

  it('checks cancellation between bounded tiles and rejects the incomplete surface', async () => {
    const f = fixture();
    const guard = vi.fn(() => {
      if (f.ctx.drawImage.mock.calls.length) throw Error('Correction target changed.');
    });
    await expect(
      prepareCompositionCorrection(f.layers, { width: 1024, height: 65 }, undefined, () => f.surface, guard),
    ).rejects.toThrow('Correction target changed.');
    expect(f.ctx.rect).toHaveBeenCalledExactlyOnceWith(0, 0, 1024, 64);
    expect(f.ctx.drawImage).toHaveBeenCalledTimes(2);
  });
});
