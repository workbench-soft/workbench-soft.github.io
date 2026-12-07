import { vi } from 'vitest';
import type { InpaintRegion } from './engine/inpaint-region';

export function surface(pixels: Uint8ClampedArray<ArrayBuffer>) {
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
export function fixture() {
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
  const seamRadius = vi.fn(() => 3);
  const matchSeam = vi.fn(() => blended);
  const ports = {
    makeCanvas: vi.fn(() => aligned.canvas),
    fetch: vi.fn(async () => Response.json({ image: { data: 'result', mimeType: 'image/png' } })),
    decode: vi.fn(async () => ({ naturalWidth: 512, naturalHeight: 512 }) as HTMLImageElement),
    current: vi.fn(() => true),
    status: vi.fn(),
    local: vi.fn(async () => crop.canvas),
    loadSeam: vi.fn(async () => ({ seamRadius, matchSeam })),
    seamRadius,
    matchSeam,
    imageData: (data: Uint8ClampedArray<ArrayBuffer>, width: number, height: number) =>
      ({ data, width, height }) as ImageData,
  };
  return { original, mask, generated, blended, crop, cropMask, aligned, region, options, ports };
}
