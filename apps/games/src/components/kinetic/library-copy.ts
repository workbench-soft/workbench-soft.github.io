import { defineCopy } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/library/en.ts';
import ru from '../../kinetic/i18n/text/library/ru.ts';
import de from '../../kinetic/i18n/text/library/de.ts';
import fr from '../../kinetic/i18n/text/library/fr.ts';
import es from '../../kinetic/i18n/text/library/es.ts';
import zh from '../../kinetic/i18n/text/library/zh.ts';
import ja from '../../kinetic/i18n/text/library/ja.ts';
import ko from '../../kinetic/i18n/text/library/ko.ts';
import nb from '../../kinetic/i18n/text/library/nb.ts';

/** Parts library text: search, filters, groups and the lesson notice. */
export const libraryCopy = defineCopy('kinetic.library', en, { ru, de, fr, es, zh, ja, ko, nb });
