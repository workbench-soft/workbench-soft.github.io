import type en from './en.ts';

export default {
  summary: 'Auswahl anordnen',
  selected: 'Ausgewählt: {n}. Verbindungen behalten ihre ursprünglichen Einstellungen und Ruhelängen.',
  align: 'Teile ausrichten',
  alignNote: 'Richte zwei oder mehr Teile an den Kanten oder der Mitte der Auswahl aus.',
  spaced: 'Mittelpunkte gleichmäßig verteilen',
  horizontal: 'Horizontal',
  vertical: 'Vertikal',
  spacedNote: 'Wähle mindestens drei Teile. Der erste und letzte Mittelpunkt bleiben fest.',
  rotationNote:
    'Eine Drehung bewegt die ganze Auswahl gemeinsam. Verlässt ein Teil die Arbeitsfläche, wird die ganze Aktion abgelehnt.',
  cancelled: 'Auswahl geändert. Die nicht gesendete Drehung wurde verworfen.',
  rotateLeft: 'Auswahl um 15 Grad gegen den Uhrzeigersinn drehen',
  rotateRight: 'Auswahl um 15 Grad im Uhrzeigersinn drehen',
  badAngle: 'Gib einen endlichen Dezimalwinkel ohne Tausendertrennzeichen ein.',
  limited: 'Winkel auf {deg}° begrenzt. ',
  angle: 'Drehen um (Grad)',
  rotate: 'Auswahl drehen',
  rotateHelp:
    'Dreht um die Mitte der Auswahl. R: 15° im Uhrzeigersinn; Umschalt+R: 15° gegen den Uhrzeigersinn. Dezimalwinkel sind auf −360°…360° begrenzt. Zieh den runden Griff auf der Arbeitsfläche; halte Umschalt für 15°-Schritte. Esc bricht ab.',
} satisfies typeof en;
