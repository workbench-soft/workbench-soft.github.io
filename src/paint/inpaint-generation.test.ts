import { describe, expect, it, vi } from 'vitest';
import { generateInpaintRegion } from './engine/inpaint-generation';
import { prepareInpaintRegion } from './engine/inpaint-region';
import type { InpaintRegion } from './engine/inpaint-region';

function surface(pixels: Uint8ClampedArray<ArrayBuffer>) {
  const context = {
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    putImageData: vi.fn(),
    globalCompositeOperation: 'source-over',
    fillStyle: '#000',
    getImageData: vi.fn(() => ({ data: pixels.slice() })),
  };
  const canvas = {
    width: 2,
    height: 2,
    getContext: () => context,
    toDataURL: vi.fn(() => 'data:image/jpeg;base64,crop'),
  } as unknown as HTMLCanvasElement;
  return { canvas, context: context as unknown as CanvasRenderingContext2D, mock: context };
}
function fixture() {
  const original = new Uint8ClampedArray(16).fill(20);
  const mask = new Uint8ClampedArray(16).fill(128);
  const generated = new Uint8ClampedArray(16).fill(80);
  const blended = new Uint8ClampedArray(16).fill(60);
  const crop = surface(original),
    cropMask = surface(mask),
    aligned = surface(generated);
  const region: InpaintRegion = {
    bounds: { left: 1, top: 1, width: 4, height: 2 },
    width: 8,
    geometry: { x: 0, y: 0, cropWidth: 4, cropHeight: 4, width: 2, height: 2 },
    crop,
    cropMask,
    sx: 0.5,
    sy: 0.5,
  };
  const options = {
    gemini: true,
    texture: false,
    prompt: 'repair',
    blend: 'auto',
    signal: new AbortController().signal,
  };
  const ports = {
    makeCanvas: vi.fn(() => aligned.canvas),
    fetch: vi.fn(async () => Response.json({ image: { data: 'result', mimeType: 'image/png' } })),
    decode: vi.fn(async () => ({ naturalWidth: 512, naturalHeight: 512 }) as HTMLImageElement),
    current: vi.fn(() => true),
    status: vi.fn(),
    local: vi.fn(async () => crop.canvas),
    seamRadius: vi.fn(() => 3),
    matchSeam: vi.fn(() => blended),
    imageData: (data: Uint8ClampedArray<ArrayBuffer>, width: number, height: number) =>
      ({ data, width, height }) as ImageData,
  };
  return { original, mask, generated, blended, crop, cropMask, aligned, region, options, ports };
}

describe('Paint inpaint region generation', () => {
  it('keeps original pixels and mask for seam matching before preparing an opaque upload', async () => {
    const f = fixture();
    f.crop.mock.fillRect.mockImplementation(() => f.original.fill(255));
    f.cropMask.mock.fillRect.mockImplementation(() => f.mask.fill(255));
    expect(await generateInpaintRegion(f.region, f.options, f.ports)).toBe(f.aligned.canvas);
    expect(f.crop.canvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.92);
    expect(f.cropMask.canvas.toDataURL).toHaveBeenCalledWith('image/jpeg', 1);
    expect(f.ports.seamRadius).toHaveBeenCalledWith(1, 'auto');
    expect(f.ports.matchSeam).toHaveBeenCalledWith(
      2,
      2,
      new Uint8ClampedArray(16).fill(20),
      f.generated,
      new Uint8ClampedArray(16).fill(128),
      3,
      true,
    );
    expect(f.aligned.mock.putImageData).toHaveBeenCalledWith({ data: f.blended, width: 2, height: 2 }, 0, 0);
    expect(f.ports.local).not.toHaveBeenCalled();
  });

  it('does not align or blend a superseded generated image', async () => {
    const f = fixture();
    f.ports.decode.mockImplementationOnce(async () => {
      f.ports.current.mockReturnValue(false);
      return { naturalWidth: 512, naturalHeight: 512 } as HTMLImageElement;
    });
    expect(await generateInpaintRegion(f.region, f.options, f.ports)).toBeNull();
    expect(f.ports.makeCanvas).not.toHaveBeenCalled();
    expect(f.ports.matchSeam).not.toHaveBeenCalled();
  });

  it('uses identical clipped source and mask coordinates for a local crop', () => {
    const crop = surface(new Uint8ClampedArray(4));
    const cropMask = surface(new Uint8ClampedArray(4));
    const canvases = [crop.canvas, cropMask.canvas];
    const source = {} as HTMLCanvasElement,
      mask = {} as HTMLCanvasElement;
    const data = new Uint8ClampedArray(100 * 80 * 4);
    data[(50 * 100 + 70) * 4 + 3] = 255;
    const selection = { data, width: 100, height: 80 } as ImageData;
    const region = prepareInpaintRegion(source, mask, selection, false, false, () => canvases.shift()!);
    expect(region.geometry).toEqual({ x: 38, y: 18, cropWidth: 62, cropHeight: 62, width: 62, height: 62 });
    expect(crop.mock.drawImage).toHaveBeenCalledWith(source, -38, -18, 100, 80);
    expect(cropMask.mock.drawImage).toHaveBeenCalledWith(mask, -38, -18, 100, 80);
    expect(crop.canvas.width).toBe(62);
    expect(cropMask.canvas.height).toBe(62);
  });

  it('rejects an empty mask before allocating or modifying any surfaces', () => {
    const makeCanvas = vi.fn();
    const source = {} as HTMLCanvasElement;
    const selection = { width: 1, height: 1, data: new Uint8ClampedArray(4) } as ImageData;
    expect(() => prepareInpaintRegion(source, source, selection, false, false, makeCanvas)).toThrow(
      'selection is empty',
    );
    expect(makeCanvas).not.toHaveBeenCalled();
  });
});
