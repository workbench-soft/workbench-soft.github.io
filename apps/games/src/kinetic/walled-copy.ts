import { WALLED_TEXT } from '../shared/walled/text.ts';
import { kineticLanguage } from './copy-locale.ts';

const byTitle = new Map(WALLED_TEXT.map((text) => [text.en[0], text]));

/** Title, description and first two hints of a chapter 11 mission in the screen language. */
export function walledCopy(englishTitle: string, locale?: string) {
  const text = byTitle.get(englishTitle);
  if (!text) return undefined;
  const [title, description, concept, direction] = text[kineticLanguage(locale)];
  return { title, description, hints: [concept, direction] as const };
}
