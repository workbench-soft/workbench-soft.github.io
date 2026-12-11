import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/community-moderation/en.ts';
import ru from './i18n/text/community-moderation/ru.ts';
import de from './i18n/text/community-moderation/de.ts';
import fr from './i18n/text/community-moderation/fr.ts';
import es from './i18n/text/community-moderation/es.ts';
import zh from './i18n/text/community-moderation/zh.ts';
import ja from './i18n/text/community-moderation/ja.ts';
import ko from './i18n/text/community-moderation/ko.ts';
import nb from './i18n/text/community-moderation/nb.ts';

// Text of the community mission moderation screens.
export const communityModerationCopy = defineCopy('community.moderation', en, { ru, de, fr, es, zh, ja, ko, nb });
