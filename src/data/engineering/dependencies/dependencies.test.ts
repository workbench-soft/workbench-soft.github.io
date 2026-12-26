import { expect, it } from 'vitest';
import { locales } from '../../../i18n/locales';
import { projects } from '../../projects';
import { technologyGroups } from '../technology';
import { dependencyCopy } from './copy';
import index from './manifest-index.json';
import links from './technology-links.json';
import unexplained from './unexplained.json';
import { technologyHref, technologyLinks } from './technology-links';

it('lists each known project and dependency at most once', () => {
  const knownProjects = new Set([...projects.map(({ id }) => id), 'studio', 'paint']);
  expect(new Set(index.projects.map(({ id }) => id)).size).toBe(index.projects.length);
  expect(new Date(index.date).toISOString().slice(0, 10)).toBe(index.date);

  for (const { id, packages } of index.projects) {
    expect(knownProjects.has(id)).toBe(true);
    expect(packages.length).toBeGreaterThan(0);
    expect(new Set(packages).size).toBe(packages.length);
    expect(packages.every((name) => /^[@A-Za-z0-9_.:/-]+$/.test(name))).toBe(true);
  }
});

it.each(locales)('%s labels the index and explains its scope', (lang) => {
  const copy = dependencyCopy[lang];
  expect(Object.values(copy).every((text) => text.trim())).toBe(true);
  if (lang !== 'en') expect(copy.lead).not.toBe(dependencyCopy.en.lead);
});

it('explains only packages that a project declares', () => {
  const declared = new Set(index.projects.flatMap(({ packages }) => packages));
  const listed = Object.values(links).flat();
  expect(new Set(listed).size).toBe(listed.length);
  expect(listed.filter((name) => !declared.has(name))).toEqual([]);
});

it('explains each package or lists it with a reason in specs/engineering.md', () => {
  const declared = new Set(index.projects.flatMap(({ packages }) => packages));
  const missing = [...declared].filter((name) => technologyHref(name) === undefined);
  expect(missing.sort()).toEqual([...unexplained].sort());
});

it('links known package names to existing technology entries', () => {
  const ids = new Set(technologyGroups.flatMap(([, entries]) => entries.map(({ id }) => id)));
  for (const id of technologyLinks.values()) expect(ids.has(id)).toBe(true);
  expect(technologyHref('expo-sqlite')).toBe('#technology-sqlite');
  expect(technologyHref('example-unmapped-package')).toBeUndefined();
});
