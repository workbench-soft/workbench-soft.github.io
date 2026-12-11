import type { ArrangeText } from '../../../arrange-copy.ts';

export default {
  changed: 'Auswahl oder Werkstatt hat sich geändert. Prüfe sie, bevor du neu anordnest.',
  sent: 'Anordnung der Auswahl gesendet.',
  notSent: 'Anordnung nicht gesendet. Prüfe die Auswahl und versuch es erneut.',
  moveCancelled: 'Verschieben vor dem Anordnen der Auswahl abgebrochen.',
  reconnect: 'Verbinde dich neu, um Teile anzuordnen.',
  waitRun: 'Warte, bis die Simulationsaktion gespeichert ist, bevor du Teile anordnest.',
  resetRun: 'Setze die Simulation zurück, bevor du Teile anordnest.',
  viewOnly: 'Mitglieder mit Lesezugriff können keine Teile anordnen.',
  select: 'Wähle bearbeitbare Teile zum Anordnen.',
  unsupported: 'Anordnungswerkzeuge sind in diesem Raum nicht verfügbar. Verbinde dich neu, um es zu prüfen.',
  unavailable: 'Anordnen ist für diese Auswahl nicht verfügbar.',
  waitEdit: 'Warte, bis die Änderung gespeichert ist, bevor du Teile anordnest.',
  left: 'Linke Kanten',
  center: 'Horizontale Mitten',
  right: 'Rechte Kanten',
  top: 'Obere Kanten',
  middle: 'Vertikale Mitten',
  bottom: 'Untere Kanten',
} satisfies ArrangeText;
