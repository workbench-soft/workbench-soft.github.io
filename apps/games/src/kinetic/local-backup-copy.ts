import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/local-backup/ru.ts';
import de from './i18n/text/local-backup/de.ts';
import fr from './i18n/text/local-backup/fr.ts';
import es from './i18n/text/local-backup/es.ts';
import zh from './i18n/text/local-backup/zh.ts';
import ja from './i18n/text/local-backup/ja.ts';
import ko from './i18n/text/local-backup/ko.ts';
import nb from './i18n/text/local-backup/nb.ts';

/** Autosave, blueprint backup and checkpoint text on this device. */
const en = {
  invalidAutosave: 'Invalid autosave',
  invalidAutosaveRoom: 'Invalid autosave room',
  loading: 'Loading local recovery…',
  saved: 'Local recovery copy saved.',
  none: 'No local recovery copy yet.',
  failed: 'Local autosave failed. Online room is unaffected.',
  invalidDesign: 'Invalid design; local recovery not updated.',
  autosaveName: 'Workshop autosave {room}',
  tooLarge: 'Blueprint file too large',
  invalidId: 'Invalid backup ID',
  limit: 'Backup limit reached. Export and remove an older backup first.',
  notReady: 'Workshop not ready',
  checkpointEditor: 'Connect as an editor to save a checkpoint.',
  checkpointName: 'Checkpoint · {title}',
  freeWorkshop: 'Free workshop',
};
export type LocalBackupText = {
  invalidAutosave: string;
  invalidAutosaveRoom: string;
  loading: string;
  saved: string;
  none: string;
  failed: string;
  invalidDesign: string;
  autosaveName: string;
  tooLarge: string;
  invalidId: string;
  limit: string;
  notReady: string;
  checkpointEditor: string;
  checkpointName: string;
  freeWorkshop: string;
};

export const localBackupCopy = defineCopy('local.backup', en, { ru, de, fr, es, zh, ja, ko, nb });
