import type { ProgressBackupText } from '../../../progress-backup-copy.ts';

export default {
  checking: 'Gespeicherter Fortschritt wird geprüft…',
  failed: 'Fortschrittsaktion fehlgeschlagen.',
  roomRemains: '{message} Der Fortschritt im Raum bleibt verfügbar.',
  interrupted: 'Ein unterbrochener Import kann wiederholt werden. Bestätige, um das Zusammenführen abzuschließen.',
  ready: 'Fortschrittssicherungen sind bereit.',
  recoveryUnavailable:
    'Gespeicherter Fortschritt lässt sich nicht wiederherstellen. Prüfe den Gerätespeicher und versuche es erneut.',
  importUnfinished:
    'Der Fortschrittsimport ist nicht fertig. Behebe den Speicherfehler und versuche es erneut: {error}',
  storageUnavailable: 'Speicher nicht verfügbar',
  someRemain: 'Etwas lokaler Fortschritt ist eventuell noch da. {error}',
  retryStorage: 'Prüfe den Gerätespeicher und versuche es erneut.',
  noLocks:
    'Dieser Browser kann das Löschen von Fortschritt nicht über Tabs hinweg abstimmen. Aktualisiere den Browser und versuche es erneut. Exportiere Fortschritt und Projekte, bevor du Websitedaten in den Browsereinstellungen löschst.',
  invalidBackup: 'Nicht unterstützte oder ungültige Fortschrittssicherung',
  invalidCompletions: 'Ungültige Missionsabschlüsse in der Sicherung',
  invalidMissionVersion: 'Ungültige Missionsversion in der Sicherung',
  duplicateResult: 'Doppeltes Kampagnenergebnis',
  tooLarge: 'Fortschrittssicherung ist größer als 5 MB',
  pendingImport: 'Schließe den offenen Fortschrittsimport ab, bevor du eine weitere Datei importierst.',
  invalidMission: 'Ungültige abgeschlossene Mission',
  invalidVersions: 'Ungültige Abschlussversionen',
  invalidVersion: 'Ungültige Abschlussversion',
  duplicateVersion: 'Doppelte Abschlussversion',
  mismatchedMission: 'Abgeschlossene Missionen passen nicht zusammen',
  invalidLegacy: 'Ungültiger alter Kampagnenverlauf',
} satisfies ProgressBackupText;
