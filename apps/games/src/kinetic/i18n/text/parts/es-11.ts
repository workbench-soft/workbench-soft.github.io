import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  shortSlackAnchor: [
    'Anclaje con holgura',
    'Añade 42 px de holgura a la cuerda nueva, dentro de la longitud máxima. La carga se mueve libre hasta que la cuerda se tensa.',
  ],
  longSlackAnchor: [
    'Anclaje con mucha holgura',
    'Añade 94 px de holgura a la cuerda nueva, dentro de la longitud máxima. Deja más espacio antes de que la carga oscile.',
  ],
  launchSpring: [
    'Resorte de compresión cargado',
    'El resorte empieza comprimido y aleja la carga conectada hasta volver a su longitud de reposo.',
  ],
  retractSpring: [
    'Resorte de tracción cargado',
    'El resorte empieza tenso y tira de la carga conectada hacia su longitud de reposo.',
  ],
  marbleBasket: [
    'Cesta para canicas',
    'Un contenedor abierto con fondo sólido y dos paredes laterales que retiene la carga que llega.',
  ],
  paddedBasket: [
    'Cesta acolchada',
    'Un contenedor abierto con fondo sólido y dos paredes laterales que retiene la carga que llega.',
  ],
  wideBasket: [
    'Contenedor ancho',
    'Un contenedor abierto con fondo sólido y dos paredes laterales que retiene la carga que llega.',
  ],
  marbleSizer: [
    'Calibre para canicas',
    'Una ranura calibradora deja pasar la carga que cabe y frena la más grande en las mordazas inclinadas.',
  ],
  squareSizer: [
    'Calibre para cajas',
    'Una ranura calibradora deja pasar la carga que cabe y frena la más grande en las mordazas inclinadas.',
  ],
  lightScale: [
    'Báscula ligera',
    'Una plataforma de pesaje sólida. HIGH mientras la carga sobre ella alcanza la masa marcada.',
  ],
  heavyScale: [
    'Báscula pesada',
    'Una plataforma de pesaje sólida. HIGH mientras la carga sobre ella alcanza la masa marcada.',
  ],
  finishBell: ['Campana de meta', 'Un golpe hace sonar la campana y devuelve la carga ligera al juego.'],
  finishGong: ['Gong de meta', 'Un blanco más ancho, con un sonido más grave y un rebote más suave que la campana.'],
  finishSensor: ['Haz de meta', 'El haz marca HIGH cuando la carga lo cruza y se borra con el reinicio.'],
  finishCounter: [
    'Contador de meta · 2',
    'Cuenta las subidas de la entrada y mantiene HIGH desde el segundo pulso hasta el reinicio.',
  ],
  finishFlag: [
    'Bandera de meta',
    'Se queda quieta hasta que una entrada HIGH baja la bandera. El reinicio la vuelve a subir.',
  ],
  squeakPad: ['Cojín chillón', 'Un cojín de meta blando y elástico que chilla cuando cae una carga encima.'],
} satisfies PartTexts;
