import { PARTS, type Kind } from '../shared/machine.ts';
import { basePurposes, knownMaterials, materialTerms } from './library-base-metadata.ts';
import { featureTerms } from './library-feature-terms.ts';
import { libraryNormalize } from './library-normalize.ts';
import { partName } from './part-name.ts';
import { materialName } from './part-terms-copy.ts';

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
        // The shown language. `searchNames` adds the other languages on the first search.
        partName(kind),
        part.category,
        purpose,
        dimensions,
        material,
        materialTerms[material ?? ''],
        material && materialName(material),
        featureTerms(kind, part),
      ].join(' '),
    );
    return [kind, { purpose, dimensions, material, searchable } satisfies LibraryMetadata];
  }),
);

export function libraryMetadata(kind: Kind): LibraryMetadata {
  return metadata.get(kind)!;
}
