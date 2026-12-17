import { expect, it } from 'vitest';
import { liquifyLocales } from './liquify-copy';
import { rangeLabel, retouchCopy, retouchLocales, retouchText } from './retouch-copy';
import { retouchGroup } from './retouch-palette-items';

it('translates every retouch tool in each language Paint ships', () => {
  expect(Object.keys(retouchLocales)).toEqual(Object.keys(liquifyLocales));
  const { en, ...translated } = retouchLocales;
  for (const copy of Object.values(translated)) {
    expect(copy.group).not.toBe(en.group);
    expect(copy.strength).not.toBe(en.strength);
    expect(Object.keys(copy.tools)).toEqual(Object.keys(en.tools));
    for (const [id, [label, hint]] of Object.entries(copy.tools)) {
      expect(label.trim()).not.toBe('');
      expect(hint).not.toBe(en.tools[id as keyof typeof en.tools][1]);
    }
  }
});

it('localizes only retouch tools and falls back to English', () => {
  expect(retouchText('smudge', 'de-AT')?.[0]).toBe('Wischfinger');
  expect(retouchText('brush', 'de')).toBeNull();
  expect(retouchCopy('no')).toBe(retouchLocales.nb);
  expect(rangeLabel({ id: 'strength', label: 'Strength' }, 'ja')).toBe('強さ');
  expect(rangeLabel({ id: 'size', label: 'Size' }, 'ja')).toBe('Size');
  expect(retouchCopy('pt-BR')).toBe(retouchLocales.en);
});

it('keeps the canonical Retouch order with the moved Clone stamp', () => {
  expect(retouchGroup.items.map((item) => item.id)).toEqual([
    'smudge',
    'spotHealing',
    'healing',
    'clone',
    'smoothing',
    'dodge',
    'burn',
  ]);
});
