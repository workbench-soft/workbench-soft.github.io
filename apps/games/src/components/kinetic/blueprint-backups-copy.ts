import { defineCopy } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/blueprint-backups/en.ts';
import ru from '../../kinetic/i18n/text/blueprint-backups/ru.ts';
import de from '../../kinetic/i18n/text/blueprint-backups/de.ts';
import fr from '../../kinetic/i18n/text/blueprint-backups/fr.ts';
import es from '../../kinetic/i18n/text/blueprint-backups/es.ts';
import zh from '../../kinetic/i18n/text/blueprint-backups/zh.ts';
import ja from '../../kinetic/i18n/text/blueprint-backups/ja.ts';
import ko from '../../kinetic/i18n/text/blueprint-backups/ko.ts';
import nb from '../../kinetic/i18n/text/blueprint-backups/nb.ts';

/** Local blueprint backups: save, import with preview, export, open and remove. */
export const blueprintBackupsCopy = defineCopy('blueprint.backups', en, { ru, de, fr, es, zh, ja, ko, nb });
