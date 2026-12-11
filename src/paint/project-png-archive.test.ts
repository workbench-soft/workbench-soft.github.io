import { afterEach, describe, expect, it, vi } from 'vitest';
import { encodeRgbaPng } from './engine/export-rgba-png';
import { drawArchiveRaster } from './engine/project-png-archive-read';

const rgba = Uint8ClampedArray.of(149, 100, 80, 128, 80, 143, 90, 128);
const source = Uint8Array.of(0xff, 0xd8, 0xff);

function fakeCanvas(height: number) {
  const put = vi.fn();
  const clear = vi.fn();
  vi.stubGlobal(
    'ImageData',
    class {
      data: Uint8ClampedArray;
      constructor(
        readonly width: number,
        readonly height: number,
      ) {
        this.data = new Uint8ClampedArray(width * height * 4);
      }
    },
  );
  return {
    canvas: () =>
      ({
        width: 1,
        height,
        getContext: () => ({ putImageData: put, clearRect: clear }),
      }) as unknown as HTMLCanvasElement,
    put,
    clear,
  };
}

async function carrier(archive?: Uint8Array<ArrayBuffer>) {
  const context = { getImageData: () => ({ data: rgba }) } as unknown as CanvasRenderingContext2D;
  return (await encodeRgbaPng(context, 1, 2, archive))!;
}

afterEach(() => vi.unstubAllGlobals());

describe('retained PNG archive pixel restore', () => {
  it.each([undefined, source])('restores exact RGBA with optional source bytes (%s)', async (archive) => {
    const { canvas, put } = fakeCanvas(2);
    expect(await drawArchiveRaster(await carrier(archive), canvas)).toBe(true);
    expect(put).toHaveBeenCalledOnce();
    expect(put.mock.calls[0][0].data.slice(0, rgba.length)).toEqual(rgba);
  });

  it('rejects excess decompressed rows and removes partial output', async () => {
    const { canvas, clear } = fakeCanvas(1);
    await expect(drawArchiveRaster(await carrier(source), canvas)).rejects.toThrow('Invalid archive PNG scanline.');
    expect(clear).toHaveBeenCalledWith(0, 0, 1, 1);
  });

  it('rejects corrupted IDAT checksums', async () => {
    const { canvas, clear } = fakeCanvas(2);
    const png = new Uint8Array(await (await carrier()).arrayBuffer());
    png[png.length - 16] ^= 1;
    await expect(drawArchiveRaster(new Blob([png], { type: 'image/png' }), canvas)).rejects.toThrow('checksum');
    expect(clear).toHaveBeenCalledWith(0, 0, 1, 2);
  });
});
