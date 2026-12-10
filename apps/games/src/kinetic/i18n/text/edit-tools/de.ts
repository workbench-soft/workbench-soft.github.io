import type { EditToolsText } from './en.ts';

export default {
  rotateLeft: 'Um 15° nach links drehen',
  rotateRight: 'Um 15° nach rechts drehen',
  gridSnap: 'Rasterfang',
  off: 'Aus',
  gearSnap: 'Zahnrad-/Zahnstangenfang',
  gearTitle: 'Der Abstand naher Zahnräder und Zahnstangen hat Vorrang vor dem Raster.',
  gearHelp: 'Richtet nahe Zahnräder oder Zahnstangen aus; verbinde sie separat.',
  selected: {
    one: '{n} Teil ausgewählt',
    few: '{n} Teile ausgewählt',
    many: '{n} Teile ausgewählt',
    other: '{n} Teile ausgewählt',
  },
  primaryNamed: 'Hauptteil: {name}',
  primary: 'Hauptteil',
  selectAll: 'Alle bearbeitbaren wählen',
  clearSelection: 'Auswahl aufheben',
  selectMultiple: 'Mehrere Teile wählen',
  partsInSelection: 'Teile in der Auswahl',
  groupHelp:
    'Verschiebe, kopiere, dupliziere oder lösche die ausgewählten Teile gemeinsam. Wähle ein einzelnes Teil, um es zu drehen oder seine Einstellungen und Verbindungen zu ändern. Die Eigenschaften unten gelten für das Hauptteil.',
} satisfies EditToolsText;
