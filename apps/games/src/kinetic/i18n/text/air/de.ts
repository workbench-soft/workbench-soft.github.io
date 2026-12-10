import type en from './en.ts';

export default {
  bellows: 'Blasebalg',
  hotAirBalloon: 'Heißluftballon',
  detail: {
    bellows: 'Landet ein bewegter Gegenstand darauf, bläst er {seconds} s lang Luft aus der Düse.',
    hotAirBalloon:
      'Eine Flamme darunter wärmt die Luft im Ballon. Nach {seconds} s ist er warm und steigt, dann kühlt er langsam ab.',
  },
  bellowsPuff: {
    title: 'Blasebalg-Stoß',
    description: 'Blase die Kerze aus. Die Kugel fällt von selbst.',
    hint: 'Stell den Blasebalg unter die Kugel und richte die Düse auf die Kerze.',
  },
  warmLift: {
    title: 'Warmer Auftrieb',
    description: 'Lass den Heißluftballon in die markierte Zone steigen.',
    hint: 'Stell die Kerze genau unter den Ballon und lass ihn warm werden.',
  },
  steamRelay: {
    title: 'Dampfstaffel',
    description: 'Blase die ferne Kerze aus. Die nahe Kerze brennt schon.',
    hint: 'Der Dampf aus dem Kessel schiebt die Kugel vom Regal. Fang sie mit dem Blasebalg.',
  },
} satisfies typeof en;
