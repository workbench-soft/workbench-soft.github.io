import { describe, expect, it, vi } from 'vitest';
import { generateInpaintRegion } from './engine/inpaint-generation';
import { prepareInpaintRegion } from './engine/inpaint-region';
import { fixture, surface } from './inpaint-generation-fixture';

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
