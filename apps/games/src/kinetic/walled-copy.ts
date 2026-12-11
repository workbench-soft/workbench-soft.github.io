import { WALLED_TEXT } from '../shared/walled/text.ts';
import { SPATIAL_TEXT } from '../shared/spatial-missions/text.ts';
import { WORKSHOP_TEXT } from '../shared/workshop/text.ts';
import { WALLED3D_TEXT } from '../shared/walled3d/text.ts';
import { defineCopy } from './i18n/define.ts';
import type { Lang } from '../shared/langs.ts';

const byTitle = (lang: Lang) => ({
  missions: Object.fromEntries(
    [...WALLED_TEXT, ...SPATIAL_TEXT, ...WORKSHOP_TEXT, ...WALLED3D_TEXT].map((text) => [text.en[0], text[lang]]),
  ),
});
const walledCatalogue = defineCopy('walled-missions', byTitle('en'), {
  ru: byTitle('ru'),
  de: byTitle('de'),
  fr: byTitle('fr'),
  es: byTitle('es'),
  zh: byTitle('zh'),
  ja: byTitle('ja'),
  ko: byTitle('ko'),
  nb: byTitle('nb'),
});

/** Title, description and first two hints of a chapter 11, 12 or 13 mission in the screen language. */
export function walledCopy(englishTitle: string, locale?: string) {
  const { missions } = walledCatalogue(locale);
  if (!Object.hasOwn(missions, englishTitle)) return undefined;
  const text = missions[englishTitle];
  const [title, description, concept, direction] = text;
  return { title, description, hints: [concept, direction] as const };
}
