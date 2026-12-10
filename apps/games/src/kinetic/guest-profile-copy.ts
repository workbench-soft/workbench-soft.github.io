import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/guest-profile/en.ts';
import ru from './i18n/text/guest-profile/ru.ts';
import de from './i18n/text/guest-profile/de.ts';
import fr from './i18n/text/guest-profile/fr.ts';
import es from './i18n/text/guest-profile/es.ts';
import zh from './i18n/text/guest-profile/zh.ts';
import ja from './i18n/text/guest-profile/ja.ts';
import ko from './i18n/text/guest-profile/ko.ts';
import nb from './i18n/text/guest-profile/nb.ts';

export const guestProfileCopy = defineCopy('guest.profile', en, { ru, de, fr, es, zh, ja, ko, nb });
