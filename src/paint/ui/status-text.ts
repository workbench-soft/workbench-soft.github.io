import { paintLanguage, type PaintLanguage } from './paint-language';
import { resultCopy, resultLocales } from './result-copy';

export const fill = (template: string, ...values: (string | number)[]) =>
  template.replace(/\{(\d)\}/g, (_, index) => String(values[Number(index)]));

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patterns = (Object.entries(resultLocales.en) as [keyof typeof resultLocales.en, string][]).map(
  ([key, template]) =>
    [
      key,
      new RegExp(
        '^' +
          template
            .split(/\{\d\}/)
            .map(escape)
            .join('(.+)') +
          '$',
      ),
    ] as const,
);

/** The engine reports in English. A known message comes back in the browser language with that `lang`. */
export function statusText(message: string, locale?: string): { text: string; lang: PaintLanguage } {
  const lang = paintLanguage(locale);
  for (const [key, pattern] of patterns) {
    const found = pattern.exec(message);
    if (found) return { text: fill(resultCopy(lang)[key], ...found.slice(1)), lang };
  }
  return { text: message, lang: 'en' };
}
