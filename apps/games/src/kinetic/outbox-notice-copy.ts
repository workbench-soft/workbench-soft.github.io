import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/outbox-notices/en.ts';
import ru from './i18n/text/outbox-notices/ru.ts';
import de from './i18n/text/outbox-notices/de.ts';
import fr from './i18n/text/outbox-notices/fr.ts';
import es from './i18n/text/outbox-notices/es.ts';
import zh from './i18n/text/outbox-notices/zh.ts';
import ja from './i18n/text/outbox-notices/ja.ts';
import ko from './i18n/text/outbox-notices/ko.ts';
import nb from './i18n/text/outbox-notices/nb.ts';

export const outboxNoticeCopy = defineCopy('outbox.notices', en, { ru, de, fr, es, zh, ja, ko, nb });

// Re-exported so edit-queue modules take both notice catalogues from one import.
export { outboxQueueCopy } from './outbox-queue-copy.ts';
