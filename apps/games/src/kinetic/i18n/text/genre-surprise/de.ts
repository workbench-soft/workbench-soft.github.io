import type en from './en.ts';

export default {
  scissors: 'Schere',
  needle: 'Nadel',
  jackBox: 'Springteufel',
  delayBox: 'Verzögerungskiste',
  windupToy: 'Aufziehspielzeug',
  kettle: 'Wasserkessel',
  detail: {
    scissors:
      'Schneidet einmal: bei HIGH oder wenn ein bewegtes Teil auf den Griff drückt. Kappt ein Seil an der Klinge und lässt einen Ballon platzen. Ein Riemen ist zu zäh.',
    needle: 'Ein fester Stift. Ein Ballon, der ihn berührt, platzt.',
    jackBox:
      'Mit einem Riemen drehen. Nach einer halben Umdrehung springt die Feder heraus und wirft weg, was davor liegt. Zerbrechliches geht kaputt. Spiegeln, um nach links zu zielen.',
    delayBox:
      'Mit einem Riemen drehen. Nach 3 Umdrehungen öffnet sich der Deckel und wirft nach oben, was darauf liegt.',
    windupToy: 'Fährt 5 Sekunden und hält dann an. Spiegeln, um nach links zu fahren.',
    kettle: 'Über eine Flamme stellen. Nach 2 Sekunden pfeift er mit Dampf und sendet HIGH.',
  },
  scissorsLesson: {
    title: 'Schnipp',
    description: 'Schwing die Kugel am Seil und lass sie in den Korb fallen.',
    hint: 'Binde die Kugel an die Seilhalterung. Setz die Schere aufs Seil und verbinde den Sensor mit ihr.',
  },
  needleLesson: {
    title: 'Peng, der Ballon',
    description: 'Lass den Ballon platzen, bevor er davonschwebt.',
    hint: 'Setz die Nadel über den Ballon.',
  },
  jackLesson: {
    title: 'Überraschung!',
    description: 'Zerbrich die Vase.',
    hint: 'Setz den Springteufel links neben die Vase und verbinde ihn per Riemen mit der Motorriemenscheibe.',
  },
  delayLesson: {
    title: 'Drei Umdrehungen',
    description: 'Wirf die Kugel über die Wand in den Korb.',
    hint: 'Setz die Verzögerungskiste unter die Kugel und verbinde sie per Riemen mit der Motorriemenscheibe.',
  },
  windupLesson: {
    title: 'Aufgezogen',
    description: 'Schieb die Kugel vom Regal in den Korb.',
    hint: 'Setz das Aufziehspielzeug aufs Regal, links neben die Kugel.',
  },
  combined: {
    title: 'Teezeit',
    description: 'Zerbrich die Vase. Die Kerze heizt den Kessel.',
    hint: 'Verbinde den Kessel mit der geschalteten Riemenscheibe und diese per Riemen mit einem Springteufel links neben der Vase.',
  },
} satisfies typeof en;
