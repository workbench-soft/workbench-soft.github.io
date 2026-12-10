import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  notReadyLocal: 'Das lokale Projekt ist nicht bereit. Öffne es erneut, bevor du diese Auswahl bearbeitest.',
  reconnect: 'Verbinde dich neu, um diese Auswahl zu duplizieren oder zu löschen.',
  reset: 'Setze die Simulation zurück, bevor du eine Auswahl duplizierst oder löschst.',
  localSaving: 'Warte, bis das lokale Projekt gespeichert ist, bevor du diese Auswahl bearbeitest.',
  localRecover: 'Stelle dieses lokale Projekt wieder her oder öffne es erneut, bevor du diese Auswahl bearbeitest.',
  membership: 'Für Gruppenaktionen ist eine Raummitgliedschaft nötig.',
  viewer: 'Zuschauer können keine Auswahl duplizieren oder löschen.',
  unsupported: 'Gruppenaktionen sind in diesem Raum nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  storageError: 'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, bevor du diese Auswahl bearbeitest.',
  storageLoading: 'Lokaler Bearbeitungsspeicher wird geöffnet, bevor du diese Auswahl bearbeitest.',
  pending: 'Warte, bis die ausstehende Änderung bestätigt ist, bevor du diese Auswahl bearbeitest.',
  selectTwo: 'Wähle mindestens zwei vorhandene bearbeitbare Teile. Gesperrte Missionsteile lassen sich nicht ändern.',
  duplicateHint: 'Alle ausgewählten Teile und ihre internen Verbindungen duplizieren.',
  deleteHint: 'Alle ausgewählten Teile und alle ihre Verbindungen löschen.',
  duplicatingLocal: 'Auswahl wird dupliziert. Die Kopien werden ausgewählt, sobald das lokale Projekt gespeichert ist.',
  deletingLocal: 'Auswahl wird gelöscht. Warte auf das Speichern des lokalen Projekts.',
  duplicatingRoom: 'Auswahl wird dupliziert. Die Kopien werden ausgewählt, sobald der Raum die Änderung bestätigt.',
  deletingRoom: 'Auswahl wird gelöscht. Warte, bis der Raum die Änderung bestätigt.',
  duplicated: forms(
    '{n} Teil dupliziert. Der Raum hat die Änderung bestätigt.',
    '{n} Teile dupliziert. Der Raum hat die Änderung bestätigt.',
  ),
  moveCancelled: 'Gruppenverschiebung abgebrochen, weil sich ein ausgewähltes Teil oder die Simulation geändert hat.',
  moveUnavailable:
    'Zum Verschieben einer Gruppe brauchst du einen verbundenen, bearbeitbaren Raum. Setze die Simulation zum Bearbeiten zurück.',
} satisfies typeof en;
