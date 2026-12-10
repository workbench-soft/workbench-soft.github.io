import type en from './en.ts';

export default {
  scissors: 'Tijeras',
  needle: 'Aguja',
  jackBox: 'Caja sorpresa',
  delayBox: 'Caja de retardo',
  windupToy: 'Juguete de cuerda',
  kettle: 'Tetera',
  detail: {
    scissors:
      'Cortan una vez: con HIGH o cuando una pieza en movimiento aprieta el mango. Cortan una cuerda en las hojas y revientan un globo. Una correa es demasiado dura.',
    needle: 'Un pincho fijo. Un globo que lo toca revienta.',
    jackBox:
      'Gírala con una correa. Tras media vuelta salta el muelle y lanza lo que tiene delante. Lo frágil se rompe. Voltéala para apuntar a la izquierda.',
    delayBox: 'Gírala con una correa. Tras 3 vueltas se abre la tapa y lanza hacia arriba lo que tiene encima.',
    windupToy: 'Avanza 5 segundos y se para. Voltéalo para que vaya a la izquierda.',
    kettle: 'Ponla sobre una llama. A los 2 segundos silba con vapor y envía HIGH.',
  },
  scissorsLesson: {
    title: 'Tijeretazo',
    description: 'Balancea la bola en la cuerda y suéltala en la cesta.',
    hint: 'Ata la bola al anclaje. Pon las tijeras en la cuerda y conecta el sensor a ellas.',
  },
  needleLesson: {
    title: '¡Pum, el globo!',
    description: 'Revienta el globo antes de que se escape volando.',
    hint: 'Pon la aguja encima del globo.',
  },
  jackLesson: {
    title: '¡Sorpresa!',
    description: 'Rompe el jarrón.',
    hint: 'Pon la caja sorpresa a la izquierda del jarrón y únela con correa a la polea del motor.',
  },
  delayLesson: {
    title: 'Tres vueltas',
    description: 'Lanza la bola por encima del muro a la cesta.',
    hint: 'Pon la caja de retardo bajo la bola y únela con correa a la polea del motor.',
  },
  windupLesson: {
    title: 'Dale cuerda',
    description: 'Empuja la bola del estante a la cesta.',
    hint: 'Pon el juguete de cuerda en el estante, a la izquierda de la bola.',
  },
  combined: {
    title: 'La hora del té',
    description: 'Rompe el jarrón. La vela calienta la tetera.',
    hint: 'Conecta la tetera a la polea con interruptor y une la polea con correa a una caja sorpresa a la izquierda del jarrón.',
  },
} satisfies typeof en;
