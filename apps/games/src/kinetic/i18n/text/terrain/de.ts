import type en from './en.ts';

export default {
  wall: 'In einer Wand. Setze das Teil auf freie Fläche.',
  noBuild: 'Bauverbot. In die schraffierte Fläche kommen keine Teile.',
  buildOnly: 'Baue nur in den markierten Bereichen.',
  socketOnly: 'In dieser Mission kommen Teile nur in Nischen.',
  socketKind: 'Diese Nische nimmt: {kinds}.',
  socketTaken: 'In dieser Nische steckt schon ein Teil. Entferne es zuerst.',
  adjustRange: 'Dieses Teil lässt sich nur im markierten Bereich drehen oder schieben.',
  unused: {
    one: 'Nutze vor dem Start alle Teile: {n} Teil ist übrig.',
    few: 'Nutze vor dem Start alle Teile: {n} Teile sind übrig.',
    many: 'Nutze vor dem Start alle Teile: {n} Teile sind übrig.',
    other: 'Nutze vor dem Start alle Teile: {n} Teile sind übrig.',
  },
  socketEmpty: 'Fülle vor dem Start die markierte Nische.',
  hazard: 'Die Kugel hat eine Gefahrenzone berührt. Ändere den Weg und starte neu.',
  gateOrder: 'Die Kugel kam zu früh durch Tor {gate}. Fahre die Tore der Reihe nach.',
  rejected: 'Der Server hat den Zug abgelehnt: {reason}',
} satisfies typeof en;
