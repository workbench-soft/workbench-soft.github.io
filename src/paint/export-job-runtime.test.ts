import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { createExportJob } from './engine/export-job';

const options = { w: 20, h: 10, mime: 'image/png', transparent: true, background: '#fff', quality: 1 };

function fixture() {
  const callbacks: BlobCallback[] = [];
  const makeCanvas = vi.fn(() => {
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({ drawImage: vi.fn(), fillRect: vi.fn() }),
      toBlob: (callback: BlobCallback) => callbacks.push(callback),
    };
    return canvas as unknown as HTMLCanvasElement;
  });
  const saveBlob = vi.fn<(blob: Blob, name: string) => void>();
  const say = vi.fn<(message: string) => void>();
  const job = createExportJob({ image: {} as HTMLCanvasElement, makeCanvas, maxPixels: 8_000_000, say, saveBlob });
  return { job, callbacks, makeCanvas, saveBlob, say };
}

describe('Paint canonical export job', () => {
  it.each([false, true])('ignores stale completion while a replacement owns the job (failure=%s)', async (failure) => {
    const { job, callbacks, makeCanvas, saveBlob, say } = fixture();
    const old = job.submit('old', options);
    expect(await job.submit('duplicate', options)).toEqual({ status: 'cancelled' });
    job.cancel();
    const replacement = job.submit('new', options);
    expect(callbacks).toHaveLength(1);
    expect(makeCanvas).toHaveBeenCalledTimes(2);
    callbacks[0]!(failure ? null : new Blob(['old'], { type: 'image/png' }));
    expect(await old).toEqual({ status: 'cancelled' });
    expect(job.isBusy()).toBe(true);
    expect(saveBlob).not.toHaveBeenCalled();
    expect(say).not.toHaveBeenCalled();
    expect(callbacks).toHaveLength(2);
    const blob = new Blob(['new'], { type: 'image/png' });
    callbacks[1]!(blob);
    expect(await replacement).toEqual({ status: 'saved' });
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(blob, 'new.png');
    expect(say).toHaveBeenCalledTimes(1);
    expect(job.isBusy()).toBe(false);
    expect(makeCanvas.mock.results.map((result) => [result.value.width, result.value.height])).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  it('rejects invalid dimensions and formats without allocation, then allows retry after download failure', async () => {
    const { job, callbacks, makeCanvas, saveBlob } = fixture();
    expect(await job.submit('oversized', { ...options, w: 8193 })).toMatchObject({ status: 'error' });
    expect(await job.submit('unsupported', { ...options, mime: 'image/gif' })).toEqual({
      status: 'error',
      message: 'Unsupported image format.',
    });
    expect(makeCanvas).not.toHaveBeenCalled();
    saveBlob.mockImplementationOnce(() => {
      throw Error('Download failed.');
    });
    const rejected = job.submit('rejected', options);
    callbacks[0]!(new Blob(['pixels'], { type: 'image/png' }));
    expect(await rejected).toEqual({ status: 'error', message: 'Download failed.' });
    expect(job.isBusy()).toBe(false);
    const retry = job.submit('retry', options);
    callbacks[1]!(new Blob(['pixels'], { type: 'image/png' }));
    expect(await retry).toEqual({ status: 'saved' });
  });

  it.each(['export-job', 'export-image', 'download-blob'])(
    'keeps %s synchronized with its standalone module',
    (name) => {
      const source = readFileSync(new URL('./engine/' + name + '.ts', import.meta.url), 'utf8');
      const runtime = readFileSync(new URL('../../public/paint/modules/' + name + '.js', import.meta.url), 'utf8');
      const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
      const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
      expect(compile(runtime)).toBe(compile(source));
    },
  );
});
