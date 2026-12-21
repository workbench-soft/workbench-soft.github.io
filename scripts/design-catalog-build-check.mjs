import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifySnapshot } from '../src/data/design-system/verify.ts';

const input = new URL('../src/data/design-system/vendor/', import.meta.url);
const read = (name) => readFileSync(new URL(name, input), 'utf8');
const catalog = verifySnapshot(read('public-design-docs.json'), read('public-design-docs.manifest.json'));
const root = 'docs/design-system/catalog/';
const locales = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];
const prefix = (locale) => (locale === 'en' ? '' : `${locale}/`);
const sections = ['components/', 'patterns/', 'tokens/'];
const entries = [
  ...catalog.components.map(({ id, kind }) => `${kind}s/${id}/`),
  ...catalog.tokens.map(({ id }) => `tokens/${id}/`),
];
const routes = ['', ...sections, ...entries];
const links = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((match) => match[1]);

export function checkCatalogBuild(dist) {
  const errors = [];
  const expected = new Set(locales.flatMap((locale) => routes.map((route) => `/${prefix(locale)}${root}${route}`)));
  expected.add('/' + root + 'previews.json');
  expected.add('/' + root + 'previews.md');
  for (const locale of locales) {
    const base = `${prefix(locale)}${root}`;
    const guide = join(dist, prefix(locale), 'docs/design-system/index.html');
    if (!existsSync(guide) || !links(readFileSync(guide, 'utf8')).includes('/' + base)) {
      errors.push(`Missing catalog entry link in ${locale} design system guide`);
    }
    for (const route of routes) {
      const path = base + route;
      const file = join(dist, path, 'index.html');
      if (!existsSync(file)) {
        errors.push(`Missing catalog page ${path}`);
        continue;
      }
      const html = readFileSync(file, 'utf8');
      if (!html.includes(`data-design-source="${catalog.sourceRevision}"`)) {
        errors.push(`Missing source revision on ${path}`);
      }
      if (!html.includes(`rel="canonical" href="https://workbench-soft.com/${path}"`)) {
        errors.push(`Missing canonical URL on ${path}`);
      }
      const anchors = links(html);
      for (const alternate of locales) {
        if (!anchors.includes(`/${prefix(alternate)}${root}${route}`)) {
          errors.push(`Missing ${alternate} language link on ${path}`);
        }
      }
      for (const link of anchors) {
        if (link.includes('/' + root) && !expected.has(link)) {
          errors.push(`Broken catalog link ${link} on ${path}`);
        }
      }
      const children =
        route === '' ? sections : sections.includes(route) ? entries.filter((entry) => entry.startsWith(route)) : [];
      for (const child of children) {
        if (!anchors.includes('/' + base + child)) errors.push(`Missing link to ${child} on ${path}`);
      }
    }
  }
  return { pages: routes.length * locales.length, errors };
}
