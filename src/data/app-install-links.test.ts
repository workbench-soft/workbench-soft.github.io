import { expect, it } from 'vitest';
import { publicApps, appPath, appSchema } from './public-apps';
import { installLinks } from './app-install-links';
import { locales, pathOf } from '../i18n/locales';
import { appCopy } from '../i18n/apps';

it.each(locales)('keeps the catalog, app content and schema in %s', (lang) => {
  const apps = publicApps(lang);
  expect(apps.map((app) => app.id)).toEqual(publicApps().map((app) => app.id));
  for (const app of apps) {
    expect(appPath(app, lang)).toBe(`${pathOf(lang)}apps/${app.id}/`);
    expect(appSchema(app, 'https://workbench-soft.com/', lang).description).toBe(app.lede);
  }
  expect(Object.keys(appCopy[lang])).toEqual(Object.keys(appCopy.en));
  if (lang !== 'en') expect(apps[0].tagline).not.toBe(publicApps()[0].tagline);
});

it('never offers a GitHub APK release as an iOS or web installation', () => {
  const app = publicApps().find((app) => app.id === 'baristep')!;
  expect(installLinks(app, 'Android')).toHaveLength(1);
  expect(installLinks(app, 'iOS')).toEqual([]);
  expect(installLinks(app, 'Web')).toEqual([]);
});

it('preserves official App Store links and opens the web sky, not the astrology guide, on the Web', () => {
  const app = publicApps().find((app) => app.id === 'skyaltar')!;
  expect(installLinks(app, 'iOS')[0].href).toContain('apps.apple.com/');
  expect(installLinks(app, 'Web').map((link) => link.href)).toEqual(['/skyaltar/sky/']);
});
