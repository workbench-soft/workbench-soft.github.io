import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: 'Retardo (60 ticks = 1 segundo)',
    switchOn: 'Estado inicial del interruptor',
    driveSpeed: 'Velocidad del motor (rad/s)',
    driveTorque: 'Par máximo (N m)',
    springFrequency: 'Frecuencia del resorte (Hz)',
    springDamping: 'Amortiguación del resorte',
    slideTravel: 'Recorrido máximo (px)',
    slideSpeed: 'Velocidad de recorrido (px/s)',
    slideForce: 'Fuerza máxima (N)',
    winchSpeed: 'Velocidad del cable (px/s)',
    winchForce: 'Fuerza de tracción máxima (N)',
    winchMinimum: 'Longitud mínima del cable (px)',
    clutchTorque: 'Par máximo del embrague por correa (N m)',
  },
  materials: {
    Brass: 'Latón',
    Wood: 'Madera',
    Glass: 'Vidrio',
    Steel: 'Acero',
    Rubber: 'Goma',
    Cork: 'Corcho',
    Iron: 'Hierro',
    Brick: 'Ladrillo',
    Foam: 'Espuma',
    Ice: 'Hielo',
    Felt: 'Fieltro',
  },
} satisfies PartTerms;
