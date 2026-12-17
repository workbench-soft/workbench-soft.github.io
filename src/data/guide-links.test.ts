import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { locales, pathOf, tags } from '../i18n/locales';
import { projects } from './projects';
import { guideLinkFor } from './guide-links';
import { guideProject } from './guide-content';
import { guideSlugs } from './guide-catalog';
import { GET as getAiIndex } from '../pages/llms.txt';

it('links app guides from their projects and every guide from the documentation index', () => {
  const files = readdirSync('src/pages/docs').filter((name) => name.endsWith('.md') && name !== 'index.md');
  const index = readFileSync('src/pages/docs/index.md', 'utf8');
  const ids = [...projects.map((p) => p.id), 'paint'];
  const links = ids.flatMap((id) => {
    const link = guideLinkFor(id);
    return link ? [link.href] : [];
  });
  const siteGuides = ['/docs/design-system/', '/docs/kinetic-spatial-workshop/'];
  const publishedLinks = [...links, ...siteGuides];
  expect(publishedLinks.sort()).toEqual(files.map((name) => `/docs/${name.slice(0, -3)}/`).sort());
  for (const href of publishedLinks) expect(index).toContain(`(${href})`);
  for (const id of ids) {
    const link = guideLinkFor(id);
    if (!link) continue;
    for (const lang of locales) {
      expect(guideLinkFor(id, lang)?.href).toBe(`${pathOf(lang)}${link.href.slice(1)}`);
      expect(guideLinkFor(id, lang)?.hreflang).toBe(tags[lang]);
      expect(guideLinkFor(id, lang)?.label).toBeTruthy();
    }
  }
  for (const id of ['design-system', 'missing', 'constructor', 'toString', '__proto__']) {
    expect(guideLinkFor(id)).toBeUndefined();
  }
});

it('keeps screenshot guide slugs and project links in sync', () => {
  for (const [slug, { id }] of Object.entries(guideProject)) {
    expect(guideLinkFor(id)?.href).toBe(`/docs/${slug}/`);
  }
  expect(guideProject.medpoisk).toBeUndefined();
  expect(guideProject.paint).toBeUndefined();
});

it('publishes the same guide set and index in every supported language', () => {
  const english = readdirSync('src/pages/docs')
    .filter((file) => file.endsWith('.md'))
    .sort();
  for (const lang of locales) {
    const directory = `src/pages${pathOf(lang)}docs`;
    const localized = readdirSync(directory)
      .filter((file) => file.endsWith('.md'))
      .sort();
    expect(localized).toEqual(english);
    const index = readFileSync(`${directory}/index.md`, 'utf8');
    for (const file of english.filter((file) => file !== 'index.md')) {
      expect(index).toContain(`(${pathOf(lang)}docs/${file.slice(0, -3)}/)`);
    }
  }
});

it('lists every guide and localized entry point in the AI site index', async () => {
  const index = await getAiIndex().text();
  for (const slug of [...guideSlugs, 'design-system']) {
    expect(index).toContain(`https://workbench-soft.com/docs/${slug}/`);
  }
  for (const lang of locales) {
    expect(index).toContain(`https://workbench-soft.com${pathOf(lang)}docs/`);
  }
});
