import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/custom-revision-library/en.ts';
import ru from './i18n/text/custom-revision-library/ru.ts';
import de from './i18n/text/custom-revision-library/de.ts';
import fr from './i18n/text/custom-revision-library/fr.ts';
import es from './i18n/text/custom-revision-library/es.ts';
import zh from './i18n/text/custom-revision-library/zh.ts';
import ja from './i18n/text/custom-revision-library/ja.ts';
import ko from './i18n/text/custom-revision-library/ko.ts';
import nb from './i18n/text/custom-revision-library/nb.ts';

/** Text for the author's library of verified private revisions. */
export const customRevisionLibraryCopy = defineCopy('custom-revision-library', en, { ru, de, fr, es, zh, ja, ko, nb });
