import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
    'Lokale Projekte nutzen gespeicherte Versionen. Öffne Lokale Projekte, um eine frühere Version wiederherzustellen.',
  reconnect: 'Verbinde dich neu, um deinen gespeicherten Verlauf zu nutzen.',
  membership: 'Für den Bearbeitungsverlauf ist eine Raummitgliedschaft nötig.',
  viewer: 'Zuschauer können Änderungen nicht rückgängig machen oder wiederholen.',
  runBlocked: 'Warte auf die gespeicherte Simulationsaktion, bevor du den Verlauf nutzt.',
  reset: 'Setze die Simulation zurück, bevor du rückgängig machst oder wiederholst.',
  unsupported: 'Rückgängig und Wiederholen sind in diesem Raum nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  storageError: 'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, bevor du den Verlauf nutzt.',
  storageLoading: 'Lokaler Bearbeitungsspeicher wird geöffnet, bevor du den Verlauf nutzt.',
  pending: 'Warte, bis die ausstehende Änderung bestätigt ist, bevor du den Verlauf nutzt.',
  waiting: 'Warte auf deinen gespeicherten Verlauf.',
  undo: 'Rückgängig',
  redo: 'Wiederholen',
  nothingUndo: 'In deinem gespeicherten Verlauf gibt es nichts rückgängig zu machen.',
  nothingRedo: 'In deinem gespeicherten Verlauf gibt es nichts zu wiederholen.',
  limitsUndo: 'Rückgängig kann diese Änderung innerhalb der aktuellen Szenenlimits nicht wiederherstellen.',
  limitsRedo: 'Wiederholen kann diese Änderung innerhalb der aktuellen Szenenlimits nicht wiederherstellen.',
  changedUndo: 'Rückgängig ist nicht verfügbar, weil sich diese Teile oder Verbindungen geändert haben.',
  changedRedo: 'Wiederholen ist nicht verfügbar, weil sich diese Teile oder Verbindungen geändert haben.',
  undoSteps: forms('{n} Schritt zurück', '{n} Schritte zurück'),
  redoSteps: forms('{n} Schritt vor', '{n} Schritte vor'),
  title: 'Dein Bearbeitungsverlauf',
  changed: 'Dein gespeicherter Verlauf hat sich geändert. Prüfe die letzte Aktion und versuche es erneut.',
} satisfies typeof en;
