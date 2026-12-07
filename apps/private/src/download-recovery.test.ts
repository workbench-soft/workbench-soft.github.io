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
