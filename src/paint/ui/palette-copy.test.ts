import { expect, it } from 'vitest';
import { groupText, paletteCopy, paletteLocales, toolText } from './palette-copy';
import { paintLanguage, paintLanguages } from './paint-language';
import { toolGroups } from './tool-palette-items';

const tools = toolGroups.flatMap((group) => group.items.map((item) => item.id));

it('has the same keys in each language Paint ships', () => {
  expect(Object.keys(paletteLocales)).toEqual([...paintLanguages]);
  for (const copy of Object.values(paletteLocales)) {
    expect(Object.keys(copy.groups)).toEqual(Object.keys(paletteLocales.en.groups));
    expect(Object.keys(copy.tools)).toEqual(Object.keys(paletteLocales.en.tools));
  }
});

it.each(paintLanguages)('names each tool and group in %s', (language) => {
  for (const group of toolGroups) expect(groupText(group.name, language).trim()).not.toBe('');
  for (const id of tools) {
    const [label, hint] = toolText(id, language);
    expect(label.trim()).not.toBe('');
    // Voice control finds a button by its visible label (WCAG 2.5.3).
    expect(hint.toLowerCase()).toContain(label.toLowerCase());
  }
});

it('translates the palette outside English', () => {
  const { en, ...translated } = paletteLocales;
  for (const copy of Object.values(translated)) {
    expect(copy.palette).not.toBe(en.palette);
    for (const id of ['transform', 'brush', 'fill', 'clone', 'smart', 'inpaint', 'upscale', 'arrow'] as const)
      expect(copy.tools[id][1]).not.toBe(en.tools[id][1]);
  }
});

it('resolves a locale to a shipped language', () => {
  expect(paintLanguage('de-AT')).toBe('de');
  expect(paintLanguage('no-NO')).toBe('nb');
  expect(paintLanguage('zh_TW')).toBe('zh');
  expect(paintLanguage('pt-BR')).toBe('en');
  expect(paletteCopy('no')).toBe(paletteLocales.nb);
});
