import { PARTS, type Kind } from '../../shared/machine.ts';
import { knownMaterials } from '../library-base-metadata.ts';
import { libraryNormalize } from '../library-normalize.ts';
import { partName } from '../part-name.ts';
import { materialName } from '../part-terms-copy.ts';
import { KINETIC_LANGS } from './lang.ts';

/**
 * Part and material names in all 9 languages, normalized for the library search.
 * It loads on the first search. The browser build writes it out as plain data.
 */
const names = Object.fromEntries(
  (Object.keys(PARTS) as Kind[]).map((kind) => {
    const material = knownMaterials[kind];
    const words = KINETIC_LANGS.flatMap((lang) => [
      partName(kind, lang),
      ...(material ? [materialName(material, lang)] : []),
    ]);
    return [kind, libraryNormalize([...new Set(words)].join(' '))];
  }),
) as Record<Kind, string>;

export default names;
