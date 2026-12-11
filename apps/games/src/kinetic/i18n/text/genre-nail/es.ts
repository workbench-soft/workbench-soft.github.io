import type en from './en.ts';

export default {
  nail: 'Clavo',
  plank: 'Tabla',
  looseWheel: 'Rueda suelta',
  detail: {
    nail: 'Ponlo sobre una pieza suelta. La pieza gira libre alrededor del clavo. Un clavo sujeta una pieza.',
    plank:
      'Una tabla suelta. Arrastra el tirador de un extremo para cambiar su largo. Una cuerda se ata al extremo más cercano.',
    looseWheel: 'Una rueda sin motor. En un clavo gira alrededor de su centro.',
  },
  plankLesson: {
    title: 'Cuélgala de un clavo',
    description: 'Haz que la bola caiga de la tabla a la cesta.',
    hint: 'Pon el clavo cerca del extremo izquierdo de la tabla. El lado largo baja hasta la clavija y la bola rueda.',
  },
  wheelLesson: {
    title: 'Giro libre',
    description: 'Clava la rueda para que la bola que cae rebote hacia la caja.',
    hint: 'Pon el clavo en el centro de la rueda suelta. Gira en vez de caer.',
  },
  combined: {
    title: 'Puente colgante',
    description: 'Sujeta la tabla para que la bola ruede hasta la cesta.',
    hint: 'Clava el extremo izquierdo de la tabla y ata el ancla de cuerda al extremo derecho.',
  },
} satisfies typeof en;
