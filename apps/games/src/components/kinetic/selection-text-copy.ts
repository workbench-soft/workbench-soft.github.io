import { defineCopy } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/selection-text/en.ts';
import ru from '../../kinetic/i18n/text/selection-text/ru.ts';
import de from '../../kinetic/i18n/text/selection-text/de.ts';
import fr from '../../kinetic/i18n/text/selection-text/fr.ts';
import es from '../../kinetic/i18n/text/selection-text/es.ts';
import zh from '../../kinetic/i18n/text/selection-text/zh.ts';
import ja from '../../kinetic/i18n/text/selection-text/ja.ts';
import ko from '../../kinetic/i18n/text/selection-text/ko.ts';
import nb from '../../kinetic/i18n/text/selection-text/nb.ts';

/** Connect-on-mechanism button and the clipboard text fallback. */
export const selectionTextCopy = defineCopy('selection.text', en, { ru, de, fr, es, zh, ja, ko, nb });
