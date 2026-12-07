import { afterEach, expect, it, vi } from 'vitest';
import { decodeProject } from './engine/project-decode';
import { projectRasterFixture } from './project-raster-decoding-fixture';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('retains the native dimension check and cleans up the recovery URL after PNG admission', async () => {
  const { project, options } = projectRasterFixture(true);
  const decode = vi.fn(async () => {});
  const drawImage = vi.fn();
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 2;
      naturalHeight = 1;
      decode = decode;
    },
  );
  const createURL = vi.spyOn(URL, 'createObjectURL');
  const revokeURL = vi.spyOn(URL, 'revokeObjectURL');
  const newLayer = vi.fn(() => ({
    id: 1,
    canvas: { width: 1, height: 1, getContext: () => ({ drawImage }) } as unknown as HTMLCanvasElement,
  }));
  await expect(decodeProject(project, { ...options, newLayer })).rejects.toThrow('Incorrect layer size');
  expect(decode).toHaveBeenCalledOnce();
  expect(drawImage).not.toHaveBeenCalled();
  expect(createURL).toHaveBeenCalledOnce();
  expect(revokeURL).toHaveBeenCalledWith(createURL.mock.results[0]!.value);
});
