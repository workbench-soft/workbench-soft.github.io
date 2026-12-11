import { fill } from './i18n/define.ts';
import { DIFFICULTY_ORDER } from './campaign-map-model.ts';
import { difficultyName, mapCopy } from './map-copy.ts';
import type { MissionDifficulty } from '../shared/machine-curated-types.ts';
import { templateText } from './i18n/missions/templates.ts';
import { kineticLang, type KineticLang } from './i18n/lang.ts';

type Table = Record<string, string>;

// English reads the mission source itself; each other language loads its own
// chunk, so a page carries one language of mission text.
const loaders = import.meta.glob<Table>(['./i18n/missions/*.json', '!./i18n/missions/en.json'], {
  import: 'default',
});
let table: Table = {};
let tableLang: KineticLang = 'en';

/** Loads the mission text of a language. A failed load keeps the English source text. */
export async function loadMissionText(lang: KineticLang = kineticLang()): Promise<KineticLang> {
  if (lang === tableLang) return lang;
  try {
    table = (await loaders['./i18n/missions/' + lang + '.json']?.()) ?? {};
    tableLang = lang;
  } catch {
    table = {};
    tableLang = 'en';
  }
  return tableLang;
}

/** Sets the loaded table directly, for tests. */
export function setMissionTable(lang: KineticLang, text: Table) {
  table = text;
  tableLang = lang;
}

/** The shown text for a key; the English source when the language lacks it. */
export const missionText = (key: string, english: string): string => table[key] ?? english;

let templates: Table | undefined;
/** The English shape of a generated-text template from `templates.ts`. */
export function templateEnglish(key: string): string {
  templates ??= templateText();
  return templates[key] ?? key;
}

/** A generated-text template in the shown language with its `{name}` values filled. */
export const missionTemplate = (key: string, vars: Record<string, string | number> = {}) =>
  fill(missionText(key, templateEnglish(key)), vars);

/** A difficulty label in the shown language: campaign ranks from the map catalogue, generator names from here. */
export const difficultyText = (name: string) =>
  (DIFFICULTY_ORDER as readonly string[]).includes(name)
    ? difficultyName(mapCopy(), name as MissionDifficulty)
    : missionText('difficulty.' + name, name);
