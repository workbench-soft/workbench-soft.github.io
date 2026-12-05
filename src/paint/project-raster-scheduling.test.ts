import { afterEach, expect, it, vi } from 'vitest';
import { validateProjectRaster } from './engine/project-raster-admission';
import { pngHeader, pngUrl } from './project-raster-admission-fixture';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function largeUrl() {
  return pngUrl(Buffer.concat([pngHeader(), Buffer.alloc(512 * 1024)]));
}

it('rejects dimensions before scanning a large malformed payload', async () => {
  const url = largeUrl();
  const corrupt = url.slice(0, 100000) + '!' + url.slice(100001);
  await expect(validateProjectRaster(corrupt, 3, 2)).rejects.toThrow('dimensions');
  await expect(validateProjectRaster(corrupt, 2, 3)).rejects.toThrow('PNG data');
});

const dataStart = 'data:image/png;base64,'.length + 44;
it.each([dataStart, dataStart + 128 * 1024 - 1, dataStart + 128 * 1024, dataStart + 128 * 1024 + 1])(
  'validates payload characters across chunk boundaries at %i',
  async (offset) => {
    const url = largeUrl();
    await expect(validateProjectRaster(url.slice(0, offset) + '=' + url.slice(offset + 1), 2, 3)).rejects.toThrow(
      'PNG data',
    );
  },
);

it('yields bounded work and closes both scheduling ports after completion or rejection', async () => {
  const NativeChannel = MessageChannel;
  const closes: ReturnType<typeof vi.spyOn>[] = [];
  let clock = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => (clock += 10));
  vi.stubGlobal(
    'MessageChannel',
    class extends NativeChannel {
      constructor() {
        super();
        closes.push(vi.spyOn(this.port1, 'close'), vi.spyOn(this.port2, 'close'));
      }
    },
  );
  const url = largeUrl();
  await validateProjectRaster(url, 2, 3);
  const at = 400000;
  await expect(validateProjectRaster(url.slice(0, at) + '!' + url.slice(at + 1), 2, 3)).rejects.toThrow('PNG data');
  expect(closes.length).toBeGreaterThan(2);
  for (const close of closes) expect(close).toHaveBeenCalledOnce();
});
