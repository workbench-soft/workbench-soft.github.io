import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { instanceParameters } from '../shared/machine-instance-parameters.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { settingLabel } from './genre-shape-copy.ts';
import { knownMaterials } from './library-base-metadata.ts';
import { materialName, parameterLabel } from './part-terms-copy.ts';

const parameters = (Object.keys(PARTS) as Kind[]).flatMap((kind) => instanceParameters(kind));
const others = KINETIC_LANGS.filter((lang) => lang !== 'en');

describe('part settings and materials', () => {
  it('labels every part setting in every language', () => {
    const english = parameters.flatMap((parameter) =>
      others
        .filter((lang) => settingLabel(parameter, lang) === parameter.label)
        .map((lang) => parameter.key + ' ' + lang),
    );
    expect([...new Set(english)]).toEqual([]);
  });

  it('keeps the English labels of the shared settings', () => {
    const drift = parameters.filter((p) => (parameterLabel(p.key, 'en') ?? p.label) !== p.label).map((p) => p.key);
    expect(drift).toEqual([]);
  });

  it('names every catalogue material in every language', () => {
    const materials = [...new Set(Object.values(knownMaterials))];
    const english = materials.flatMap((material) =>
      ['ru', 'zh', 'ja', 'ko'].filter((lang) => materialName(material, lang) === material),
    );
    expect(english).toEqual([]);
    expect(materialName('Brass', 'de')).toBe('Messing');
  });
});
