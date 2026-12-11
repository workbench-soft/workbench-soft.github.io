import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/custom-publication/en.ts';
import ru from './i18n/text/custom-publication/ru.ts';
import de from './i18n/text/custom-publication/de.ts';
import fr from './i18n/text/custom-publication/fr.ts';
import es from './i18n/text/custom-publication/es.ts';
import zh from './i18n/text/custom-publication/zh.ts';
import ja from './i18n/text/custom-publication/ja.ts';
import ko from './i18n/text/custom-publication/ko.ts';
import nb from './i18n/text/custom-publication/nb.ts';

/** Text for verifying and saving a private mission revision. */
export const customPublicationCopy = defineCopy('custom-publication', en, { ru, de, fr, es, zh, ja, ko, nb });
