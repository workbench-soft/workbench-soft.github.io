import type en from './en.ts';

export default {
  nail: 'Nagel',
  plank: 'Brett',
  looseWheel: 'Loses Rad',
  detail: {
    nail: 'Setz ihn auf ein loses Teil. Das Teil dreht sich frei um den Nagel. Ein Nagel hält ein Teil.',
    plank: 'Ein loses Brett. Zieh am Endgriff, um die Länge zu ändern. Ein Seil hält am näheren Ende.',
    looseWheel: 'Ein Rad ohne Motor. Auf einem Nagel dreht es sich um seine Mitte.',
  },
  plankLesson: {
    title: 'An den Nagel hängen',
    description: 'Kipp die Kugel vom Brett in den Korb.',
    hint: 'Setz den Nagel nahe am linken Ende des Bretts. Die lange Seite sinkt auf den Stift, und die Kugel rollt ab.',
  },
  wheelLesson: {
    title: 'Freilauf',
    description: 'Nagle das Rad fest, damit die fallende Kugel davon in die Kiste springt.',
    hint: 'Setz den Nagel in die Mitte des losen Rads. Es dreht sich, statt zu fallen.',
  },
  combined: {
    title: 'Hängebrücke',
    description: 'Halte das Brett hoch, damit die Kugel in den Korb rollt.',
    hint: 'Nagle das linke Ende des Bretts fest und binde den Seilanker an das rechte Ende.',
  },
} satisfies typeof en;
