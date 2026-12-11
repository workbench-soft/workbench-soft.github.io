import type en from './en.ts';

export default {
  offlineUnsupported:
    'Offline-Öffnen ist in diesem Browser nicht verfügbar. Exportiere Projekte, um eine Sicherung zu behalten.',
  offlinePreparing: 'Dateien für Offline-Projekte werden vorbereitet…',
  offlineNotReady: 'Offline-Dateien sind noch nicht bereit. Lass diese Seite offen oder versuche es online erneut.',
  offlinePending: 'Ein Offline-Update steht aus. Schließe Kinetic-Tabs und öffne online erneut, um es abzuschließen.',
  offlineReady: 'Lokale Projekte können offline geöffnet und gestartet werden.',
  offlineIncomplete: 'Offline-Dateien sind unvollständig. Öffne online erneut, um sie vorzubereiten.',
  offlineFailed: 'Offline-Dateien konnten nicht gespeichert werden. Der Export lokaler Projekte ist weiter verfügbar.',
  rejected: 'Änderung abgelehnt. Deine ursprüngliche Änderung wurde lokal behalten.',
  storageReload:
    'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, um ausstehende Änderungen wiederherzustellen, bevor du weiter bearbeitest.',
  resetFirst: 'Setze die Simulation zurück, bevor du den Bauplan änderst.',
  waitRun: 'Warte, bis die gespeicherte Simulationsaktion fertig ist, bevor du die Werkstatt änderst.',
  otherTab: 'Ein anderer Tab hat eine ausstehende Änderung. Versuche es nach der Synchronisierung erneut.',
  storageError: 'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, bevor du bearbeitest.',
  protocol: 'Das Bearbeitungsprotokoll des Raums ist nicht verfügbar. Verbinde dich neu, bevor du bearbeitest.',
  waiting: 'Warte auf den lokalen Befehlsspeicher oder die vorherige Änderung. Versuche es erneut.',
  notQueued: 'Die Änderung konnte nicht eingereiht werden. Prüfe sie und versuche es erneut.',
} satisfies typeof en;
