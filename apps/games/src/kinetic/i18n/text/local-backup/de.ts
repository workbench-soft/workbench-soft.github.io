import type { LocalBackupText } from '../../../local-backup-copy.ts';

export default {
  invalidAutosave: 'Ungültige automatische Sicherung',
  invalidAutosaveRoom: 'Ungültiger Raum der automatischen Sicherung',
  loading: 'Lokale Wiederherstellung wird geladen…',
  saved: 'Lokale Wiederherstellungskopie gespeichert.',
  none: 'Noch keine lokale Wiederherstellungskopie.',
  failed: 'Lokale automatische Sicherung fehlgeschlagen. Der Online-Raum ist nicht betroffen.',
  invalidDesign: 'Ungültiger Entwurf; lokale Wiederherstellung nicht aktualisiert.',
  autosaveName: 'Automatische Sicherung der Werkstatt {room}',
  tooLarge: 'Bauplandatei zu groß',
  invalidId: 'Ungültige Sicherungs-ID',
  limit: 'Sicherungslimit erreicht. Exportiere und entferne zuerst eine ältere Sicherung.',
  notReady: 'Werkstatt nicht bereit',
  checkpointEditor: 'Verbinde dich als Bearbeiter, um einen Speicherpunkt zu sichern.',
  checkpointName: 'Speicherpunkt · {title}',
  freeWorkshop: 'Freie Werkstatt',
} satisfies LocalBackupText;
