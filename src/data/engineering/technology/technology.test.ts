import { expect, it } from 'vitest';
import { locales } from '../../../i18n/locales';
import { projects } from '../../projects';
import { technologyCopy, technologyEntries, technologyGroups } from './index';

const projectIds = new Set(projects.map(({ id }) => id));
const entryIds = technologyGroups.flatMap(([, entries]) => entries.map(({ id }) => id));

it('has a distinct entry with alternatives and a public project link', () => {
  expect(new Set(entryIds).size).toBe(entryIds.length);

  for (const [, entries] of technologyGroups) {
    for (const { name, alternatives, project } of entries) {
      expect(name.trim()).not.toBe('');
      expect(alternatives.length).toBeGreaterThan(0);
      expect(projectIds.has(project) || ['paint', 'studio'].includes(project)).toBe(true);
    }
  }
});

it.each(locales)('%s describes every technology and names every group', (lang) => {
  const copy = technologyCopy[lang];
  expect(Object.keys(copy.entries).sort()).toEqual([...entryIds].sort());
  expect(Object.keys(copy.groups)).toEqual(technologyGroups.map(([group]) => group));
  expect(copy.title.trim()).not.toBe('');
  expect(copy.alternatives.trim()).not.toBe('');

  for (const [group] of technologyGroups) {
    expect(copy.groups[group].trim()).not.toBe('');
    for (const { id, description } of technologyEntries(lang, group)) {
      expect(description.trim()).not.toBe('');
      if (lang !== 'en') {
        expect(description).not.toBe(technologyCopy.en.entries[id as keyof typeof copy.entries]);
      }
    }
  }
});
