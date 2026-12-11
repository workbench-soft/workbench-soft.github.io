import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/community-publication/en.ts';
import ru from './i18n/text/community-publication/ru.ts';
import de from './i18n/text/community-publication/de.ts';
import fr from './i18n/text/community-publication/fr.ts';
import es from './i18n/text/community-publication/es.ts';
import zh from './i18n/text/community-publication/zh.ts';
import ja from './i18n/text/community-publication/ja.ts';
import ko from './i18n/text/community-publication/ko.ts';
import nb from './i18n/text/community-publication/nb.ts';

// Text of the community mission publication screens.
export const communityPublicationCopy = defineCopy('community.publication', en, { ru, de, fr, es, zh, ja, ko, nb });
