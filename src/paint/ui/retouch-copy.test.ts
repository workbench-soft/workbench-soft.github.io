import { expect, it } from 'vitest';
import { liquifyLocales } from './liquify-copy';
import { advancedFieldById } from '../engine/advanced-field-schema';
import { optionLabel, settingLabel, retouchCopy, retouchLocales, retouchText } from './retouch-copy';
import { retouchGroup } from './retouch-palette-items';

it('translates every retouch tool in each language Paint ships', () => {
  expect(Object.keys(retouchLocales)).toEqual(Object.keys(liquifyLocales));
  const { en, ...translated } = retouchLocales;
  for (const copy of Object.values(translated)) {
    expect(copy.group).not.toBe(en.group);
    expect(copy.strength).not.toBe(en.strength);
    expect(copy.range).not.toBe(en.range);
    expect(copy.aligned).not.toBe(en.aligned);
    expect(Object.keys(copy.tones)).toEqual(Object.keys(en.tones));
    expect(Object.values(copy.tones).filter((tone) => Object.values(en.tones).includes(tone))).toEqual([]);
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
  expect(settingLabel({ id: 'strength', label: 'Strength' }, 'ja')).toBe('強さ');
  expect(settingLabel({ id: 'aligned', label: 'Aligned' }, 'no')).toBe('Justert');
  expect(settingLabel({ id: 'size', label: 'Size' }, 'ja')).toBe('Size');
  expect(retouchCopy('pt-BR')).toBe(retouchLocales.en);
  expect(optionLabel('retouchTone', { value: 'shadows', label: 'shadows' }, 'nb')).toBe('Skygger');
  expect(optionLabel('guideAxis', { value: 'x', label: 'Vertical (X)' }, 'nb')).toBe('Vertical (X)');
  const field = advancedFieldById.retouchTone;
  expect(field.options.map((option) => option.value)).toEqual(Object.keys(retouchLocales.en.tones));
});

it('keeps the canonical Retouch order with the moved Clone stamp', () => {
  expect(retouchGroup.items.map((item) => item.id)).toEqual([
    'smudge',
    'liquify',
    'spotHealing',
    'healing',
    'clone',
    'smoothing',
    'dodge',
    'burn',
  ]);
});
