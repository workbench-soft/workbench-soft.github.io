import { afterEach, describe, expect, it, vi } from 'vitest';
import { apps } from './apps.ts';
import { download } from './download.ts';
import { downloadError } from './download-error.ts';
import { downloadText } from './i18n/download.ts';
import { locales, tags } from '../../../src/i18n/locales.ts';

const app = apps.find((item) => item.id === 'reddit-desk')!;
afterEach(() => vi.unstubAllGlobals());

describe('download recovery', () => {
  it('stops before any archive request when a published release lacks its installer', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json([{ tag_name: 'reddit-desk-v1', draft: false, assets: [] }]));
    vi.stubGlobal('fetch', request);
    expect(await download(app, { GITHUB_TOKEN: 'test-token' })).toBe('missing-asset');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('reports network failure without leaking implementation details to the visitor', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('upstream request failed')));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await download(app, { GITHUB_TOKEN: 'test-token' })).toBe('unavailable');
    log.mockRestore();
  });

  it.each([undefined, 'reddit-desk'])('recovers when release metadata stalls (%s)', async (tagPrefix) => {
    const controller = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const request = vi.fn<typeof fetch>().mockImplementation((_input, init) => {
      const signal = init?.signal;
      if (!signal) return Promise.reject(new Error('No metadata deadline'));
      return new Promise<Response>((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
    });
    vi.stubGlobal('fetch', request);
    try {
      const pending = download({ ...app, tagPrefix }, { GITHUB_TOKEN: 'test-token' });
      controller.abort();
      expect(await pending).toBe('unavailable');
      expect(timeout).toHaveBeenCalledWith(15_000);
      expect(request).toHaveBeenCalledTimes(1);
      expect(request.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
    } finally {
      controller.abort();
      timeout.mockRestore();
      log.mockRestore();
    }
  });

  it('does not impose the metadata deadline on the streamed asset', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json([
          {
            tag_name: 'reddit-desk-v1',
            draft: false,
            assets: [
              { name: 'RedditDesk-1-windows-x64-setup.exe', url: 'https://api.github.com/repos/o/r/releases/assets/1' },
            ],
          },
        ]),
      )
      .mockResolvedValueOnce(new Response(null, { status: 302, headers: { Location: 'https://example.invalid/file' } }))
      .mockResolvedValueOnce(new Response('binary'));
    vi.stubGlobal('fetch', request);
    const result = await download(app, { GITHUB_TOKEN: 'test-token' });
    expect(result).toBeInstanceOf(Response);
    if (!(result instanceof Response)) throw new Error('Expected download response');
    expect(await result.text()).toBe('binary');
    expect(request.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
    expect(request.mock.calls[1]?.[1]?.signal).toBeUndefined();
    expect(request.mock.calls[2]?.[1]).toBeUndefined();
  });

  it.each(locales)('offers retry and an app-list escape route in %s', (lang) => {
    const html = downloadError(app, lang, 'missing-asset');
    expect(html).toContain(`<html lang="${tags[lang]}">`);
    expect(html).toContain(downloadText[lang].retry);
    expect(html).toContain(`href="/private/?lang=${lang}"`);
    expect(html).toContain(`href="?lang=${lang}"`);
    expect(html).not.toContain('download>');
  });

  it('escapes app titles in the error page', () => {
    expect(downloadError({ ...app, name: '<script>bad()</script>' }, 'en', 'unavailable')).not.toContain('<script>');
  });
});
