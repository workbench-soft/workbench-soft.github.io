import { describe, expect, it, vi } from 'vitest';
import { captureCompositionCorrectionTarget } from './engine/color-correction-composition-preview';
import { renderColorCorrection } from './engine/color-correction-raster';
import { stack } from './color-correction-composition-project-fixture';

function fixture() {
  const composite = Uint8ClampedArray.from([135, 60, 95, 255]);
  const context = {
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
  const previewContext = {
    drawImage: vi.fn(),
    getImageData: vi.fn((_x: number, _y: number, w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    })),
    imageSmoothingQuality: 'low',
  };
  const stage = { width: 0, height: 0, getContext: () => context } as unknown as HTMLCanvasElement;
  const preview = { width: 0, height: 0, getContext: () => previewContext } as unknown as HTMLCanvasElement;
  const factory = vi.fn().mockReturnValueOnce(stage).mockReturnValueOnce(preview);
  const layer = { canvas: {} as HTMLCanvasElement, visible: true, opacity: 1, blend: 'source-over' as const };
  return { layer, stage, preview, factory, context, previewContext, composite };
}

describe('Paint P25 composition preview capture', () => {
  it('renders only preceding adjustments after compositing and captures an independent bounded preview', async () => {
    const f = fixture();
    const source = stack();
    const target = await captureCompositionCorrectionTarget(
      [f.layer],
      { width: 1, height: 1 },
      source,
      f.factory,
      () => {},
      { index: 1 },
    );
    expect(target.targetKind).toBe('composition');
    expect(target.index).toBe(1);
    expect(target.enabled).toBe(false);
    expect(f.context.putImageData).toHaveBeenCalledExactlyOnceWith(
      { data: renderColorCorrection(f.composite, source.records[0]!.recipe) },
      0,
      0,
    );
    expect(f.previewContext.drawImage).toHaveBeenCalledExactlyOnceWith(f.stage, 0, 0, 1, 1);
    expect(target.preview).toEqual({ width: 1, height: 1, pixels: new Uint8ClampedArray(4) });
    expect(f.stage.width).toBe(0);
    expect(f.preview.width).toBe(0);
    expect(source).toEqual(stack());
  });

  it('bounds the longest preview side while retaining aspect ratio', async () => {
    const f = fixture();
    const target = await captureCompositionCorrectionTarget(
      [f.layer],
      { width: 1024, height: 100 },
      undefined,
      f.factory,
      () => {},
    );
    expect(target.preview.width).toBe(512);
    expect(target.preview.height).toBe(50);
    expect(target.preview.pixels).toHaveLength(512 * 50 * 4);
    expect(f.context.getImageData).not.toHaveBeenCalled();
    expect(f.previewContext.imageSmoothingQuality).toBe('high');
    expect(f.stage.height).toBe(0);
    expect(f.preview.height).toBe(0);
  });

  it('discards both surfaces if the target changes before publishing the preview', async () => {
    const f = fixture();
    const guard = () => {
      if (f.previewContext.getImageData.mock.calls.length) throw new Error('Correction target changed.');
    };
    await expect(
      captureCompositionCorrectionTarget([f.layer], { width: 2, height: 2 }, undefined, f.factory, guard),
    ).rejects.toThrow('Correction target changed.');
    expect(f.stage.width).toBe(0);
    expect(f.preview.width).toBe(0);
  });
});
