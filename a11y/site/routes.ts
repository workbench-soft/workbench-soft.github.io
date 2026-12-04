import { locales, pathOf } from '../../src/i18n/locales';
import { appPath, publicApps } from '../../src/data/public-apps';
import type { sitePage } from './browser';

export async function* siteRoutes(open: ReturnType<typeof sitePage>) {
  for (const lang of locales) {
    const base = pathOf(lang);
    const home = await open(base);
    yield home.page;
    await home.page.locator('footer').last().scrollIntoViewIfNeeded();
    yield home.page;
    for (const route of ['tools/', 'about/', 'privacy-policy/', 'testers/', 'docs/', 'docs/paint/']) {
      yield (await open(base + route)).page;
    }
  }
  for (const route of [
    '/apps/',
    ...publicApps().map(appPath),
    '/404.html',
    '/skyaltar/astrology/',
    '/skyaltar/astrology/basics/natal-chart/',
    '/skyaltar/astrology/today/',
  ]) {
    yield (await open(route)).page;
  }
}
