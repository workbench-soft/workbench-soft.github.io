import { PARTS, type Kind } from '../shared/machine.ts';
import { basePurposes, knownMaterials, materialTerms } from './library-base-metadata.ts';
import { featureTerms } from './library-feature-terms.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';
import { partName } from './part-name.ts';
import { materialName } from './part-terms-copy.ts';

export const libraryNormalize = (value: string) =>
  value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export type LibraryMetadata = { purpose: string; dimensions: string; material?: string; searchable: string };

const metadata = new Map(
  (Object.keys(PARTS) as Kind[]).map((kind) => {
    const part = PARTS[kind];
    const purpose = part.detail ?? basePurposes[kind] ?? part.name;
    const material = knownMaterials[kind];
    const dimensions = part.w + ' × ' + part.h + ' px';
    const searchable = libraryNormalize(
      [
        kind,
        part.name,
        // Search finds a part by its name in any language, English included.
        ...KINETIC_LANGS.map((lang) => partName(kind, lang)),
        part.category,
        purpose,
        dimensions,
        material,
        materialTerms[material ?? ''],
        ...(material ? KINETIC_LANGS.map((lang) => materialName(material, lang)) : []),
        featureTerms(kind, part),
      ].join(' '),
    );
    return [kind, { purpose, dimensions, material, searchable } satisfies LibraryMetadata];
  }),
);

export function libraryMetadata(kind: Kind): LibraryMetadata {
  return metadata.get(kind)!;
}
