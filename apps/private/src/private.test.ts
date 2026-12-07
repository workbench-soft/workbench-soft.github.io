import { describe, expect, it } from 'vitest';
import { locales } from '../../../src/i18n/locales.ts';
import { shape, strings } from '../../../src/i18n/shape.ts';
import { apps } from './apps.ts';
import { catalogs, en } from './i18n/index.ts';
import worker from './index.ts';
import { pick } from './download.ts';

const env = { ACCESS_TEAM: 'example.cloudflareaccess.com', ACCESS_AUD: 'aud' };
const call = (path: string, headers: Record<string, string> = {}) =>
  worker.fetch(new Request(`https://insiders.example${path}`, { headers }), env);

describe.each(Object.entries(catalogs))('%s private catalog', (_, catalog) => {
  it('has the keys and placeholders of English', () => expect(shape(catalog)).toEqual(shape(en)));
  it('has no empty string', () => expect(strings(catalog).filter((s) => !s.trim())).toEqual([]));
});

describe.each(apps)('$name', (app) => {
  it('has a line and the steps in each language', () => {
    for (const lang of locales) {
      expect(app.about[lang]?.trim()).toBeTruthy();
      expect(app.steps[lang]).toHaveLength(app.steps.en.length);
    }
  });
});

describe('access', () => {
  it('refuses a request without the Access token', async () => {
    expect((await call('/private/')).status).toBe(403);
  });

  it('refuses a forged token', async () => {
    const response = await call('/private/', { 'Cf-Access-Jwt-Assertion': 'a.b.c' });
    expect(response.status).toBe(403);
    expect(response.headers.get('X-Robots-Tag')).toContain('noindex');
  });
});

describe('download', () => {
  const release = (tag: string, names: string[]) => ({
    tag_name: tag,
    draft: false,
    assets: names.map((name, i) => ({ name, url: `https://api.github.com/repos/o/r/releases/assets/${i}` })),
  });

  it('serves the matching release file', () => {
    const app = apps.find((a) => a.id === 'reddit-desk')!;
    const file = pick(app, release('reddit-desk-v1', ['latest.json', 'RedditDesk-1-windows-x64-setup.exe']));
    expect(file).toMatchObject({ name: 'RedditDesk-1-windows-x64-setup.exe', path: '/repos/o/r/releases/assets/1' });
  });

  it('serves a source zip only for apps installed from source', () => {
    const app = apps.find((a) => a.id === 'disk-reorg')!;
    expect(pick(app, release('v2', []))?.name).toBe('disk-reorg-v2.zip');
  });

  it('never substitutes source code for a missing installer', () => {
    const app = apps.find((a) => a.id === 'reddit-desk')!;
    expect(pick(app, release('reddit-desk-v1', ['latest.json']))).toBeNull();
    expect(pick(app, release('reddit-desk-v1', []))).toBeNull();
  });

  it('still asks Access before a download', async () => {
    expect((await call('/private/download/suno-download')).status).toBe(403);
  });
});
