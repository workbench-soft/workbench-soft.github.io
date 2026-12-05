import { describe, expect, it } from 'vitest';
import { deferred } from './upscale-workflow-fixture';
import { exportFixture, resultCanvas } from './upscale-result-command-fixture';

describe('Paint upscale result PNG export', () => {
  it('exports results above the editable canvas limit without changing their dimensions', async () => {
    const { ports, commands, blob } = exportFixture();
    const large = resultCanvas(3840, 2400);
    ports.result.mockReturnValue(large);
    await commands.save();
    expect(ports.encode).toHaveBeenCalledExactlyOnceWith(large);
    expect(ports.download).toHaveBeenCalledExactlyOnceWith(blob, 'paint-upscaled-3840x2400.png');
  });

  it('ignores missing results and suppresses duplicate saves while encoding', async () => {
    const { canvas, blob, ports, commands } = exportFixture();
    ports.result.mockReturnValueOnce(null);
    await commands.save();
    expect(ports.encode).not.toHaveBeenCalled();
    const encoding = deferred<Blob | null>();
    ports.encode.mockReturnValueOnce(encoding.promise);
    const saving = commands.save();
    await commands.save();
    expect(ports.encode).toHaveBeenCalledExactlyOnceWith(canvas);
    encoding.resolve(blob);
    await saving;
    expect(ports.download).toHaveBeenCalledExactlyOnceWith(blob, 'paint-upscaled-320x200.png');
    await commands.save();
    expect(ports.download).toHaveBeenCalledTimes(2);
  });

  it.each(['null', 'error', 'success'] as const)(
    'allows replacement while pending and ignores stale %s',
    async (outcome) => {
      const { blob, ports, commands } = exportFixture();
      const old = deferred<Blob | null>();
      const next = deferred<Blob | null>();
      ports.encode.mockReturnValueOnce(old.promise).mockReturnValueOnce(next.promise);
      const previous = commands.save();
      const replacement = resultCanvas(640, 400);
      ports.result.mockReturnValue(replacement);
      const current = commands.save();
      expect(ports.encode).toHaveBeenLastCalledWith(replacement);
      if (outcome === 'error') old.reject(new Error('Obsolete encoding failed'));
      else old.resolve(outcome === 'null' ? null : blob);
      await previous;
      await commands.save();
      expect(ports.encode).toHaveBeenCalledTimes(2);
      expect(ports.status).not.toHaveBeenCalled();
      expect(ports.download).not.toHaveBeenCalled();
      next.resolve(blob);
      await current;
      expect(ports.download).toHaveBeenCalledExactlyOnceWith(blob, 'paint-upscaled-640x400.png');
    },
  );

  it('cancels pending work and allows a new save of the same result without stale completion interference', async () => {
    const { blob, ports, commands } = exportFixture();
    const old = deferred<Blob | null>();
    const next = deferred<Blob | null>();
    ports.encode.mockReturnValueOnce(old.promise).mockReturnValueOnce(next.promise);
    const previous = commands.save();
    commands.cancel();
    const current = commands.save();
    old.resolve(blob);
    await previous;
    await commands.save();
    expect(ports.encode).toHaveBeenCalledTimes(2);
    expect(ports.download).not.toHaveBeenCalled();
    next.resolve(blob);
    await current;
    expect(ports.download).toHaveBeenCalledTimes(1);
    expect(ports.status).not.toHaveBeenCalled();
  });

  it.each(['null', 'mime', 'encode', 'download', 'unknown'] as const)(
    'reports a current %s failure and permits retry',
    async (failure) => {
      const { blob, ports, commands } = exportFixture();
      if (failure === 'null') ports.encode.mockResolvedValueOnce(null);
      if (failure === 'mime') ports.encode.mockResolvedValueOnce(new Blob(['jpeg'], { type: 'image/jpeg' }));
      if (failure === 'encode' || failure === 'unknown')
        ports.encode.mockImplementationOnce(() => {
          throw failure === 'encode' ? new Error('Encoding failed') : 'Unknown failure';
        });
      if (failure === 'download')
        ports.download.mockImplementationOnce(() => {
          throw new Error('Download failed');
        });
      await commands.save();
      const message = {
        null: 'Could not encode the PNG.',
        mime: 'Could not encode the PNG.',
        encode: 'Encoding failed',
        download: 'Download failed',
        unknown: 'Could not save the PNG.',
      }[failure];
      expect(ports.status).toHaveBeenCalledExactlyOnceWith(message);
      ports.download.mockClear();
      await commands.save();
      expect(ports.encode).toHaveBeenCalledTimes(2);
      expect(ports.download).toHaveBeenCalledExactlyOnceWith(blob, 'paint-upscaled-320x200.png');
    },
  );
});
