import type en from './en.ts';

export default {
  unavailable: 'Die Prüfung privater Missionen ist vorübergehend nicht verfügbar.',
  retry: 'Verfügbarkeit erneut prüfen',
  summary: 'Private Missionsrevision prüfen und speichern',
  intro:
    'Exportiere deinen privaten Missionsentwurf, löse seine Spieleraufgabe und exportiere dann deinen Versuch. Sende beide Dateien an dein aktuelles Profil, damit der Server sie prüft. Die Referenz wird privat gespeichert und nicht mit anderen Spielern geteilt.',
  legend: 'Mission und fertige Konstruktion',
  draft: 'Datei des privaten Missionsentwurfs',
  attempt: 'Exportierte Versuchsdatei',
  submit: 'Prüfen und in meinem Profil speichern',
  stop: 'Nicht mehr warten',
  revisionId: 'ID der geprüften privaten Revision',
  note: 'Dies speichert eine private, unveränderliche Revision. Sie wird nicht automatisch geteilt und zählt nicht für die Kampagne.',
  checking: 'Beide Missionsdateien werden geprüft…',
  replaying: 'Der Server spielt deinen Versuch nach…',
  exists: 'Diese geprüfte Revision gibt es bereits.',
  saved: 'Geprüfte private Revision gespeichert.',
  stopped: 'Warten beendet. Der Server kann die Prüfung noch abschließen; versuch es nach der Wartezeit erneut.',
} satisfies typeof en;
