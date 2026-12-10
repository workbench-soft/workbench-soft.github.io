import type en from './en.ts';

export default {
  bellows: 'Fuelle',
  hotAirBalloon: 'Globo aerostático',
  kettle: 'Hervidor',
  detail: {
    bellows: 'Un objeto en movimiento que cae encima saca un soplo de aire por la boquilla durante {seconds} s.',
    hotAirBalloon:
      'Una llama debajo calienta el aire del globo. Caliente tras {seconds} s, sube y luego se enfría despacio.',
    kettle: 'Una llama debajo hace hervir el agua en {seconds} s. Luego sale vapor por el pico mientras arde la llama.',
  },
  bellowsPuff: {
    title: 'Soplo de fuelle',
    description: 'Apaga la vela. La bola cae sola.',
    hint: 'Pon el fuelle bajo la bola y apunta la boquilla a la vela.',
  },
  warmLift: {
    title: 'Ascenso cálido',
    description: 'Sube el globo aerostático a la zona marcada.',
    hint: 'Pon la vela justo debajo del globo y deja que se caliente.',
  },
  steamRelay: {
    title: 'Relevo de vapor',
    description: 'Apaga la vela lejana. La vela cercana ya arde.',
    hint: 'El vapor del hervidor empuja la bola fuera del estante. Atrápala con el fuelle.',
  },
} satisfies typeof en;
