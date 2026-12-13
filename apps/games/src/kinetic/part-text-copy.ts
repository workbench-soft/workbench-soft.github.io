import { PARTS, type Kind } from '../shared/machine.ts';
import { basePurposes } from './library-base-metadata.ts';
import { defineCopy } from './i18n/define.ts';
import { kineticLang, type KineticLang } from './i18n/lang.ts';
import ru from './i18n/text/parts/ru.ts';
import de from './i18n/text/parts/de.ts';
import fr from './i18n/text/parts/fr.ts';
import es from './i18n/text/parts/es.ts';
import zh from './i18n/text/parts/zh.ts';
import ja from './i18n/text/parts/ja.ts';
import ko from './i18n/text/parts/ko.ts';
import nb from './i18n/text/parts/nb.ts';

/** The name and the one-sentence description of a part. */
export type PartText = readonly [name: string, detail: string];
export type PartTexts = Partial<Record<Kind, PartText>>;

// English stays in the shared catalogue, which the Worker also reads.
const en: PartTexts = Object.fromEntries(
  (Object.keys(ru) as Kind[]).map((kind) => {
    const part = PARTS[kind];
    return [kind, [part.name, part.detail ?? basePurposes[kind] ?? part.name]];
  }),
);

const texts: Record<KineticLang, PartTexts> = { en, ru, de, fr, es, zh, ja, ko, nb };

export const partTextCopy = defineCopy('kinetic.part.text', en, { ru, de, fr, es, zh, ja, ko, nb });

/** Name and description of a part in the shown language; undefined while a kind waits for its batch. */
export const partText = (kind: Kind, locale?: string): PartText | undefined => texts[kineticLang(locale)][kind];
