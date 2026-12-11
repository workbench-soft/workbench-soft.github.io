import type en from './en.ts';

export default {
  draftName: 'Lokaler Entwurf',
  draftChanged: 'Entwurf geändert. Aktualisiere und versuche es erneut.',
  limit: 'Limit für lokale Entwürfe erreicht. Exportiere und entferne zuerst einen älteren Entwurf.',
  closeTabs:
    'Schließe andere Kinetic-Tabs und öffne die lokalen Projekte erneut, um das Speicher-Upgrade abzuschließen.',
  damaged: 'Projektdaten sind beschädigt oder haben eine nicht unterstützte Version.',
  changedOrFailed: 'Projekt geändert oder konnte nicht aktualisiert werden. Aktualisiere und versuche es erneut.',
  noRecovery: 'Keine versuchte Änderung zum Wiederherstellen.',
  currentUnavailable: 'Aktueller Entwurf nicht verfügbar.',
  projectChanged: 'Projekt geändert. Aktualisiere und versuche es erneut.',
  recovered: '{name} (wiederhergestellt)',
  loading: 'Lokale Projekte werden geladen…',
  backupsUnavailable: 'Bauplan-Sicherungen sind nicht verfügbar. Lokale Projekte bleiben verfügbar.',
  storageUnavailable: 'Speicher für lokale Projekte nicht verfügbar.',
  finishSaving: 'Warte auf das Speichern oder stelle deine versuchte Änderung wieder her, bevor du weiter bearbeitest.',
  savingFailed:
    'Lokales Speichern wurde nicht abgeschlossen. Deine versuchte Änderung findest du unter Lokale Projekte.',
  displayFailed:
    'Der gespeicherte Entwurf konnte nicht angezeigt werden. Öffne das lokale Projekt erneut, um ihn wiederherzustellen.',
  finishContinue: 'Warte auf das Speichern oder stelle deine versuchte Änderung wieder her, bevor du fortfährst.',
  resetFirst: 'Setze die Simulation zurück, bevor du den Bauplan änderst.',
  opening: 'Lokales Projekt wird geöffnet…',
  localOnly: 'Nur lokal',
  unavailable: 'Lokales Projekt nicht verfügbar',
  chooseAnother:
    'Wähle ein anderes lokales Projekt oder stelle es wieder her. Es wurde keine Online-Werkstatt geöffnet.',
  stayOnDevice:
    'Änderungen und Übungsergebnisse bleiben auf diesem Gerät. Exportiere eine Sicherung, um eine weitere Kopie zu behalten.',
  refreshFailed:
    'Dieses lokale Projekt konnte nicht aktualisiert werden. Exportiere seine gespeicherte Kopie, bevor du es erneut öffnest.',
  status: 'Lokales Projekt',
} satisfies typeof en;
