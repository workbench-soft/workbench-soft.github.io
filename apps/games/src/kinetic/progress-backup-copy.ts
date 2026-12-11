import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/progress-backup/ru.ts';
import de from './i18n/text/progress-backup/de.ts';
import fr from './i18n/text/progress-backup/fr.ts';
import es from './i18n/text/progress-backup/es.ts';
import zh from './i18n/text/progress-backup/zh.ts';
import ja from './i18n/text/progress-backup/ja.ts';
import ko from './i18n/text/progress-backup/ko.ts';
import nb from './i18n/text/progress-backup/nb.ts';

const en = {
  checking: 'Checking saved progress…',
  failed: 'Progress operation failed.',
  roomRemains: '{message} Room progress remains available.',
  interrupted: 'An interrupted import is ready to retry. Confirm to finish merging.',
  ready: 'Progress backups are ready.',
  recoveryUnavailable: 'Saved progress recovery is unavailable. Retry after checking device storage.',
  importUnfinished: 'Progress import is unfinished. Retry after resolving the storage error: {error}',
  storageUnavailable: 'storage unavailable',
  someRemain: 'Some local progress may remain. {error}',
  retryStorage: 'Retry after checking device storage.',
  noLocks:
    'This browser cannot coordinate progress deletion across tabs. Update the browser and retry. Export progress and projects before clearing site data in browser settings.',
  invalidBackup: 'Unsupported or invalid progress backup',
  invalidCompletions: 'Invalid progress completions',
  invalidMissionVersion: 'Invalid progress mission version',
  duplicateResult: 'Duplicate campaign result',
  tooLarge: 'Progress backup exceeds 5 MB',
  pendingImport: 'Finish the pending progress import before importing another file.',
  invalidMission: 'Invalid completed mission',
  invalidVersions: 'Invalid completion versions',
  invalidVersion: 'Invalid completion version',
  duplicateVersion: 'Duplicate completion version',
  mismatchedMission: 'Mismatched completed mission',
  invalidLegacy: 'Invalid legacy campaign history',
};

export type ProgressBackupText = typeof en;

/** Progress backup status and the errors its import, export and clear steps show. */
export const progressBackupCopy = defineCopy('progress.backup', en, { ru, de, fr, es, zh, ja, ko, nb });
