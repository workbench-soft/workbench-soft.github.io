import { describe, expect, it } from 'vitest';
import { locales } from '../../i18n/locales';
import { shape, strings } from '../../i18n/shape';
import { projects } from '../projects';
import { archs } from './index';
import { designKeys } from './types';

const cases = projects.map((project) => [project.id, project] as const);
const languages = projects.flatMap(({ id }) => locales.filter((lang) => lang !== 'en').map((lang) => [id, lang] as const));
const keys = projects.flatMap(({ id }) => designKeys.map((key) => [id, key] as const));

describe('Project architecture data', () => {
  it.each(cases)('%s has a file in each language', (id) => {
    expect(Object.keys(archs[id] ?? {}).toSorted()).toEqual([...locales].toSorted());
  });

  it.each(cases)('%s has a line for each feature, keyed by its English name', (id, project) => {
    const names = project.groups.flatMap((g) => g.features.map((f) => f.name));
    expect(Object.keys(archs[id]?.en?.features ?? {}).toSorted()).toEqual(names.toSorted());
  });

  it.each(languages)('%s: %s has the keys and lists of English', (id, lang) => {
    expect(shape(archs[id]?.[lang])).toEqual(shape(archs[id]?.en));
  });

  it.each(keys)('%s has 2 to 4 design lines on %s', (id, key) => {
    expect(archs[id]?.en?.design[key].length).toBeGreaterThanOrEqual(2);
    expect(archs[id]?.en?.design[key].length).toBeLessThanOrEqual(4);
  });

  it.each(cases)('%s links to projects that exist', (id) => {
    const ids = new Set(projects.map((p) => p.id));
    for (const link of archs[id]?.en?.links ?? []) if (/^[a-z0-9-]+$/.test(link.to)) expect(ids).toContain(link.to);
  });

  it.each(cases)('%s has no empty string and no dash between words', (id) => {
    const all = Object.values(archs[id] ?? {}).flatMap(strings);
    expect(all.filter((s) => !s.trim() || /[—–]| - /.test(s))).toEqual([]);
  });
});
