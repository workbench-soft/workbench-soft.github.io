import type en from './en.ts';

export default {
  connectTo: 'Mit {port} verbinden',
  disconnectAll: 'Alle Verbindungen des ausgewählten Teils lösen',
  wires: 'Drähte',
  output: 'Gewählter Ausgang',
  drives: 'Antriebe',
  ropes: 'Seile',
  hoses: 'Luftschläuche',
  welds: 'Starre Verbindungen',
  overlap: {
    one: '{n} überlappendes Teil markiert. Prüfe vor dem Start auf ungewollte Kollisionen.',
    few: '{n} überlappende Teile markiert. Prüfe vor dem Start auf ungewollte Kollisionen.',
    many: '{n} überlappende Teile markiert. Prüfe vor dem Start auf ungewollte Kollisionen.',
    other: '{n} überlappende Teile markiert. Prüfe vor dem Start auf ungewollte Kollisionen.',
  },
  hoist:
    'Der Flaschenzug braucht zwei verschiedene Lasten unter seinem linken und rechten Anschluss in ihrer Verbindungslänge.',
  rope: 'Ein Seil ist ungültig oder über seine Höchstlänge gespannt. Rück seine Enden näher zusammen.',
  transmission: 'Einige Zahnräder oder Riemenscheiben sind außer Reichweite. Pass ihren Abstand vor dem Start an.',
  picker: 'Verbindungen des ausgewählten Teils',
  choose: 'Verbindung wählen',
  remove: 'Ausgewählte Verbindung entfernen',
} satisfies typeof en;
