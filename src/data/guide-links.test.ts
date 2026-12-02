import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { locales } from '../i18n/locales';
import { projects } from './projects';
import { guideLinkFor } from './guide-links';

it('links every published guide from the correct project and the documentation index', () => {
  const files = readdirSync('src/pages/docs').filter((name) => name.endsWith('.md') && name !== 'index.md');
  const index = readFileSync('src/pages/docs/index.md', 'utf8');
  const ids = [...projects.map((p) => p.id), 'paint'];
  const links = ids.flatMap((id) => {
    const link = guideLinkFor(id);
    return link ? [link.href] : [];
  });
  expect([...links].sort()).toEqual(files.map((name) => `/docs/${name.slice(0, -3)}/`).sort());
  for (const href of links) expect(index).toContain(`(${href})`);
  for (const id of ids) {
    const link = guideLinkFor(id);
    if (!link) continue;
    for (const lang of locales) {
      expect(guideLinkFor(id, lang)?.href).toBe(link.href);
      expect(guideLinkFor(id, lang)?.label).toBeTruthy();
    }
  }
  expect(guideLinkFor('missing')).toBeUndefined();
});
