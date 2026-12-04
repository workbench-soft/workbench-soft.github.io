import { afterEach, describe, expect, it, vi } from 'vitest';
import { validateProjectRaster } from './engine/project-raster-admission';
import { pngBlob, pngHeader, pngUrl } from './project-raster-admission-fixture';

afterEach(() => vi.restoreAllMocks());

describe('Paint project PNG envelope admission', () => {
  it('reads only the 33-byte Blob header and never the full raster', async () => {
    const blob = pngBlob(Buffer.concat([pngHeader(), Buffer.alloc(4096)]));
    const slice = vi.spyOn(blob, 'slice');
    const read = vi.spyOn(blob, 'arrayBuffer').mockRejectedValue(Error('Full read forbidden'));
    await validateProjectRaster(blob, 2, 3);
    expect(slice).toHaveBeenCalledExactlyOnceWith(0, 33);
    expect(read).not.toHaveBeenCalled();
  });

  it('decodes only 44 base64 characters even when the payload is larger', async () => {
    const url = pngUrl(Buffer.concat([pngHeader(), Buffer.alloc(4096)]));
    const decode = vi.spyOn(globalThis, 'atob');
    await validateProjectRaster(url, 2, 3);
    expect(decode).toHaveBeenCalledExactlyOnceWith(pngHeader().toString('base64'));
  });

  it('bounds Blob size before any byte read and accepts the exact limit', async () => {
    const blob = pngBlob();
    Object.defineProperty(blob, 'size', { value: 64 * 1024 * 1024 + 1, configurable: true });
    const slice = vi.spyOn(blob, 'slice');
    await expect(validateProjectRaster(blob, 2, 3)).rejects.toThrow('64 MiB');
    expect(slice).not.toHaveBeenCalled();
    Object.defineProperty(blob, 'size', { value: 64 * 1024 * 1024 });
    await expect(validateProjectRaster(blob, 2, 3)).resolves.toBeUndefined();
  });

  it('rejects an oversized data URL before decoding its base64', async () => {
    const decode = vi.spyOn(globalThis, 'atob');
    const url = 'data:image/png;base64,' + 'A'.repeat(Math.ceil((64 * 1024 * 1024) / 3) * 4 + 4);
    await expect(validateProjectRaster(url, 2, 3)).rejects.toThrow('64 MiB');
    expect(decode).not.toHaveBeenCalled();
  });

  it.each([undefined, null, 42, {}, new Blob([pngHeader()]), new Blob([pngHeader()], { type: 'image/jpeg' })])(
    'rejects a non-PNG envelope %j',
    async (input) => {
      await expect(validateProjectRaster(input as string | Blob, 2, 3)).rejects.toThrow('PNG data');
    },
  );

  it.each([
    (url: string) => url.replace('image/png', 'image/jpeg'),
    (url: string) => url.replace(';base64', ''),
    (url: string) => url + 'A',
    (url: string) => url + '====',
    (url: string) => url + 'AA=A',
    (url: string) => url + 'AAA\n',
    (url: string) => url + 'AAA_',
    (url: string) => url + 'AB==',
    (url: string) => url + 'AAB=',
  ])('rejects malformed base64, padding and MIME before decoding', async (change) => {
    const decode = vi.spyOn(globalThis, 'atob');
    await expect(validateProjectRaster(change(pngUrl()), 2, 3)).rejects.toThrow('PNG');
    expect(decode).not.toHaveBeenCalled();
  });

  it.each([0, 1, 2])('accepts canonical base64 for payloads with %i trailing bytes', async (length) => {
    const url = pngUrl(Buffer.concat([pngHeader(), Buffer.alloc(length)]));
    await expect(validateProjectRaster(url, 2, 3)).resolves.toBeUndefined();
  });
});
