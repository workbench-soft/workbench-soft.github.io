import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { partDetail, partName } from './part-name.ts';

const kinds = Object.keys(PARTS) as Kind[];
const others = KINETIC_LANGS.filter((lang) => lang !== 'en');

describe('part names and descriptions', () => {
  it('gives every part a name and a description in every language', () => {
    const missing = kinds.flatMap((kind) =>
      others.flatMap((lang) =>
        partName(kind, lang).trim() && partDetail(kind, lang)?.trim() ? [] : [`${kind} ${lang}`],
      ),
    );
    expect(missing).toEqual([]);
  });

  it('names Russian parts in Cyrillic, so English left behind shows', () => {
    const english = kinds.filter((kind) => partName(kind, 'ru') === PARTS[kind].name);
    expect(english).toEqual([]);
  });

  it('reads English from the shared catalogue', () => {
    expect(partName('ball', 'en')).toBe(PARTS.ball.name);
    expect(partName('ball', 'de')).toBe('Messingkugel');
    expect(partDetail('crate', 'fr')).toContain('bois');
  });
});
