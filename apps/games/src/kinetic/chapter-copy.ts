import { defineCopy } from './i18n/define.ts';
import { englishChapters } from './i18n/chapters-en.ts';
import { westChapterCopy, type ChapterLines } from './i18n/chapters-west.ts';
import { asiaChapterCopy as asia } from './i18n/chapters-asia.ts';

const c = (chapters: ChapterLines) => ({ chapters });
const west = westChapterCopy;

export const chapterCatalogue = defineCopy('campaign-chapters', c(englishChapters), {
  ru: c(west.ru),
  de: c(west.de),
  fr: c(west.fr),
  es: c(west.es),
  nb: c(west.nb),
  zh: c(asia.zh),
  ja: c(asia.ja),
  ko: c(asia.ko),
});

/** The translated name and description of a campaign chapter (1 to 11). */
export function chapterCopy(id: number, locale?: string) {
  const line = chapterCatalogue(locale).chapters[id - 1];
  return { title: line?.[0] ?? '', description: line?.[1] ?? '' };
}
