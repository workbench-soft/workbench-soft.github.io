import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/community-browser/en.ts';
import ru from './i18n/text/community-browser/ru.ts';
import de from './i18n/text/community-browser/de.ts';
import fr from './i18n/text/community-browser/fr.ts';
import es from './i18n/text/community-browser/es.ts';
import zh from './i18n/text/community-browser/zh.ts';
import ja from './i18n/text/community-browser/ja.ts';
import ko from './i18n/text/community-browser/ko.ts';
import nb from './i18n/text/community-browser/nb.ts';

// Text of the community mission browser screens.
export const communityBrowserCopy = defineCopy('community.browser', en, { ru, de, fr, es, zh, ja, ko, nb });
