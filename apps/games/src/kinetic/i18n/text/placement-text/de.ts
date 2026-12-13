import type { PlacementText } from '../../../placement-text-copy.ts';

export default {
  reopenLocal: 'Öffne das lokale Projekt erneut, bevor du ein Teil platzierst.',
  reconnect: 'Verbinde dich neu, bevor du ein Teil platzierst.',
  reset: 'Setze die Simulation zurück, bevor du ein Teil platzierst.',
  viewer: 'Zuschauer können keine Teile platzieren.',
  control: 'Schließe den offenen Simulationsbefehl ab oder stelle ihn wieder her, bevor du ein Teil platzierst.',
  localSaving: 'Warte, bis das lokale Projekt gespeichert ist.',
  localRecover: 'Stelle das lokale Projekt wieder her oder öffne es neu, bevor du ein Teil platzierst.',
  membership: 'Zum Platzieren musst du Mitglied des Raums sein.',
  protocol: 'Bearbeiten im Raum ist nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  storageError: 'Der lokale Bearbeitungsspeicher ist nicht verfügbar. Lade neu, bevor du ein Teil platzierst.',
  storageOpening: 'Der lokale Bearbeitungsspeicher wird geöffnet, bevor du ein Teil platzieren kannst.',
  pending: 'Warte, bis die offene Änderung bestätigt ist.',
  choosePart: 'Wähle ein Teil aus der Bibliothek, um die Platzierung zu sehen.',
  noStock: 'Für dieses Teil ist kein Vorrat oder Platz in der Szene mehr übrig.',
  outside: 'Zieh die Vorschau in die Werkstatt, bevor du platzierst.',
  angleError: 'Gib einen endlichen Winkel ein. Nutze Punkt oder Komma für Dezimalstellen.',
  changed: 'Die Platzierung hat sich geändert. Prüfe die Vorschau, bevor du platzierst.',
  changedContinue: 'Die Platzierung hat sich geändert. Prüfe die Vorschau, bevor du weitermachst.',
  previewChanged: 'Die Vorschau hat sich geändert. Prüfe sie, bevor du bestätigst.',
  savingLocal: 'Das Teil wird auf diesem Gerät gespeichert…',
  waitingRoom: 'Warte, bis der Raum die Platzierung bestätigt…',
  notApplied:
    'Das Teil wurde nicht platziert. Prüfe den gespeicherten oder wiederhergestellten Aufbau und versuche es erneut.',
  savedLocal: 'Auf diesem Gerät gespeichert.',
  roomConfirmed: 'Der Raum hat die Platzierung bestätigt.',
  added: '{name} hinzugefügt. {saved}',
  addedNext: '{name} hinzugefügt. {saved} Zieh es zum Verschieben oder wähle ein anderes Teil.',
  suggested:
    'Vorgeschlagene Rampe unter dem Ball. Bestätige mit Platzieren oder Enter, oder wähle eine eigene Position.',
  ready: 'Bereit zum Platzieren. Die umrandete Vorschau nutzt diesen Winkel und diese Größe.',
} satisfies PlacementText;
