import { defineCopy } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/local-drafts/en.ts';
import ru from '../../kinetic/i18n/text/local-drafts/ru.ts';
import de from '../../kinetic/i18n/text/local-drafts/de.ts';
import fr from '../../kinetic/i18n/text/local-drafts/fr.ts';
import es from '../../kinetic/i18n/text/local-drafts/es.ts';
import zh from '../../kinetic/i18n/text/local-drafts/zh.ts';
import ja from '../../kinetic/i18n/text/local-drafts/ja.ts';
import ko from '../../kinetic/i18n/text/local-drafts/ko.ts';
import nb from '../../kinetic/i18n/text/local-drafts/nb.ts';

/** Local projects text: create, list, history and recovery. */
export const localDraftsCopy = defineCopy('kinetic.local-drafts', en, { ru, de, fr, es, zh, ja, ko, nb });
