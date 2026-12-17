import { expect, it, vi } from 'vitest';
import { prepareImportedProjectPng } from './project-icc-png.js';

vi.mock('./project-icc-containers.js', () => ({
  hasSupportedContainerIcc: async () => true,
}));
vi.mock('./export-rgba-png.js', () => ({
  encodeRgbaPng: async () => null,
}));

it('creates ICC conversion canvases from the imported image owner document', async () => {
  const context = { drawImage: vi.fn() } as unknown as CanvasRenderingContext2D;
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
  } as unknown as HTMLCanvasElement;
  const ownerDocument = { createElement: vi.fn(() => canvas) } as unknown as Document;
  const image = {
    naturalWidth: 2,
    naturalHeight: 2,
    ownerDocument,
  } as unknown as HTMLImageElement;

  await prepareImportedProjectPng(new Blob(['source'], { type: 'image/jpeg' }), image);

  expect(ownerDocument.createElement).toHaveBeenCalledWith('canvas');
  expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
  expect(canvas.width).toBe(0);
  expect(canvas.height).toBe(0);
});
