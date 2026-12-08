import { describe, expect, it, vi } from 'vitest';
import { createExportJob } from './engine/export-job';

const options = { w: 4000, h: 2000, mime: 'image/png', transparent: true, background: '#fff', quality: 1 };

function fixture() {
  const image = { pixel: 1 };
  const callbacks: { complete: BlobCallback; canvas: { width: number; height: number; pixel: number } }[] = [];
  const canvases: { width: number; height: number; pixel: number }[] = [];
  const makeCanvas = () => {
    const canvas = {
      width: 0,
      height: 0,
      pixel: 0,
      getContext: () => ({
        drawImage: (source: typeof image) => {
          canvas.pixel = source.pixel;
        },
      }),
      toBlob: (complete: BlobCallback) => callbacks.push({ complete, canvas }),
    };
    canvases.push(canvas);
    return canvas as unknown as HTMLCanvasElement;
  };
  const saveBlob = vi.fn<(blob: Blob, name: string) => void>();
  const say = vi.fn<(message: string) => void>();
  const job = createExportJob({
    image: image as unknown as CanvasImageSource,
    maxPixels: 8_000_000,
    makeCanvas,
    saveBlob,
    say,
  });
  const bytes = () => canvases.reduce((sum, canvas) => sum + canvas.width * canvas.height * 4, 0);
  return { image, job, callbacks, bytes, saveBlob, say };
}

describe('Paint cancelled native export memory bounds', () => {
  it.each([false, true])('retains only one encoder and one queued raster (stale failure=%s)', async (failure) => {
    const { image, job, callbacks, bytes, saveBlob, say } = fixture();
    const first = job.submit('old', options);
    expect(callbacks).toHaveLength(1);
    expect(bytes()).toBe(32_000_000);
    job.cancel();
    for (let i = 0; i < 100; i++) {
      const abandoned = job.submit('abandoned', options);
      expect(callbacks).toHaveLength(1);
      expect(bytes()).toBe(64_000_000);
      job.cancel();
      expect(await abandoned).toEqual({ status: 'cancelled' });
      expect(bytes()).toBe(32_000_000);
    }
    image.pixel = 42;
    const latest = job.submit('latest', options);
    image.pixel = 99;
    expect(callbacks).toHaveLength(1);
    expect(bytes()).toBe(64_000_000);
    callbacks[0]!.complete(failure ? null : new Blob(['old'], { type: 'image/png' }));
    expect(await first).toEqual({ status: 'cancelled' });
    expect(callbacks).toHaveLength(2);
    expect(callbacks[1]!.canvas.pixel).toBe(42);
    expect(bytes()).toBe(32_000_000);
    expect(job.isBusy()).toBe(true);
    expect(saveBlob).not.toHaveBeenCalled();
    expect(say).not.toHaveBeenCalled();
    const blob = new Blob(['latest'], { type: 'image/png' });
    callbacks[1]!.complete(blob);
    expect(await latest).toEqual({ status: 'saved' });
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(blob, 'latest.png');
    expect(say).toHaveBeenCalledTimes(1);
    expect(bytes()).toBe(0);
    expect(job.isBusy()).toBe(false);
  });
});
