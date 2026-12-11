import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'Verbindung zum Raum wird hergestellt. Versuche es erneut, sobald die Verbindung steht.',
  helpFailed: 'Die Hilfe konnte nicht geladen werden. Prüfe die Verbindung und tippe erneut auf Hilfe.',
  moveBeforeMode: 'Verschieben vor dem Wechsel des Simulationsmodus abgebrochen.',
  moveResized: 'Verschieben abgebrochen, weil sich die Werkbank in der Größe geändert hat.',
  offline: 'OFFLINE',
  fixLinks: 'VERBINDUNGEN PRÜFEN',
  phases: {
    edit: 'BEARBEITEN',
    running: 'LÄUFT',
    paused: 'PAUSIERT',
    victory: 'GESCHAFFT',
    timeout: 'ZEIT ABGELAUFEN',
  },
  run: 'Maschine starten',
  resume: 'Fortsetzen',
  runAgain: 'Erneut starten',
  checkingProfile: 'Profil wird geprüft…',
  profileUnavailable: 'Profil nicht verfügbar. Versuche es erneut.',
  invalidShare: 'Gib einen gültigen Missionslink oder Zugangscode ein.',
} satisfies WorkbenchNoticeText;
