import { afterEach, expect, test, vi } from 'vitest';
import { drawProjectPng } from './project-retained-png.js';

afterEach(() => vi.unstubAllGlobals());

test('a reopened picture is drawn in main memory, as the import draws it', async () => {
  vi.stubGlobal(
    'Image',
    class {
      src = '';
      naturalWidth = 4;
      naturalHeight = 2;
      decode = async () => undefined;
    },
  );
  const drawImage = vi.fn();
  const getContext = vi.fn(() => ({ drawImage }));
  const canvas = { getContext } as unknown as HTMLCanvasElement;
  expect(await drawProjectPng('data:image/png;base64,AA==', 4, 2, () => canvas, false)).toBe(canvas);
  expect(getContext).toHaveBeenCalledWith('2d', { willReadFrequently: true });
  expect(drawImage).toHaveBeenCalledOnce();
});
