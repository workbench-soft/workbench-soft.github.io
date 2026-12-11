import type { RunText } from '../../../run-text-copy.ts';

export default {
  reconnect: 'Verbinde dich neu, um die Simulation zu steuern.',
  editorRole: 'Zum Steuern der Simulation brauchst du die Rolle Bearbeiter.',
  reloadStorage: 'Lade neu, um den Simulationsspeicher wiederherzustellen.',
  waitDesign: 'Warte, bis der Aufbau gespeichert ist.',
  waitAction: 'Warte auf die Bestätigung der gespeicherten Simulationsaktion.',
  noStepSpeed: 'Schritt und Tempo sind in diesem Raum nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  resetToRun: 'Setze die Simulation zurück, um einen neuen Lauf zu starten.',
  pauseToStep: 'Pausiere die Simulation, bevor du einen Schritt machst.',
  moveBeforeStep: 'Verschieben vor dem Simulationsschritt abgebrochen.',
  leftEdit:
    'Verschieben abgebrochen, weil die Simulation den Bearbeitungsmodus verlassen hat. Setze sie zurück, bevor du bearbeitest.',
  otherTab: 'Ein anderer Tab hat eine offene Simulationsaktion. Diese wird zuerst wiederhergestellt.',
  storagePending: 'Der Simulationsspeicher ist nicht verfügbar. Lade neu, um die offene Aktion wiederherzustellen.',
  storageContinue: 'Der Simulationsspeicher ist nicht verfügbar. Lade neu, um fortzufahren.',
  waitOrReconnect:
    'Warte auf die gespeicherte Simulationsaktion oder verbinde dich neu, bevor du die Simulation steuerst.',
  conflict: 'Die Simulation hat sich vor deiner Aktion geändert. Prüfe ihren Stand und versuche es erneut.',
  unavailable: 'Diese Simulationsaktion ist im aktuellen Zustand nicht verfügbar.',
  played: 'Start bestätigt.',
  paused: 'Pause gespeichert.',
  reset: 'Simulation zurückgesetzt. Bauplan behalten.',
  level: 'Mission gewechselt und gespeichert.',
  step: 'Einen Schritt weiter zu Takt {tick}.',
  speed: 'Simulationstempo auf {speed}× gesetzt.',
  labels: {
    'local-saving': 'Lokales Projekt wird gespeichert…',
    'local-saved': 'Projekt auf diesem Gerät gespeichert.',
    'local-conflict':
      'Projekt in einem anderen Tab geändert. Deine Änderung kannst du exportieren oder getrennt speichern.',
    'local-conflict-saved':
      'Projekt in einem anderen Tab geändert. Deine Änderung wurde als eigenes wiederhergestelltes Projekt gespeichert.',
    'local-error':
      'Lokales Speichern fehlgeschlagen. Exportiere deine Änderung oder speichere sie als eigenes Projekt.',
    'local-unavailable':
      'Lokales Projekt nicht verfügbar. Wähle ein anderes Projekt oder stelle eine gespeicherte Version wieder her.',
    'local-run-error': 'Der Laufstand konnte nicht gespeichert werden. Dein gespeicherter Bauplan ist unversehrt.',
    loading: 'Lokaler Bearbeitungsspeicher wird geöffnet…',
    offline: 'Offline: Warte auf die Verbindung zum Raum.',
    saving: 'Änderung wird gespeichert, warte auf Bestätigung…',
    waiting: 'Offene Änderung behalten, warte auf Abgleich.',
    saved: 'Alle lokalen Änderungen vom Raum bestätigt.',
    conflict: 'Änderungskonflikt: Die ursprüngliche Änderung bleibt lokal erhalten.',
    rejected: 'Änderung abgelehnt: Die ursprüngliche Änderung bleibt lokal erhalten.',
    error: 'Lokaler Bearbeitungsspeicher nicht verfügbar: Lade neu, bevor du bearbeitest.',
    viewer: 'Nur ansehen: Du folgst dem geteilten Raum.',
    legacy: 'Verbunden: Dauerhafte Wiederherstellung ist auf diesem Client nicht verfügbar.',
    unsupported: 'Bearbeitungsprotokoll des Raums nicht unterstützt: Bearbeiten nicht möglich.',
  },
} satisfies RunText;
