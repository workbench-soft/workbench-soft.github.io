import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  longPendulum: [
    'Péndulo largo',
    'Cuelga de un extremo y oscila por la gravedad. La longitud y la masa cambian cómo empuja la carga cercana.',
  ],
  heavyPendulum: [
    'Péndulo pesado',
    'Cuelga de un extremo y oscila por la gravedad. La longitud y la masa cambian cómo empuja la carga cercana.',
  ],
  miniDomino: [
    'Minidominó',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  narrowDomino: [
    'Dominó estrecho',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  broadDomino: [
    'Dominó de base ancha',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  lowDomino: [
    'Dominó bajo',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  gripDomino: [
    'Dominó adherente',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  leadDomino: [
    'Dominó lastrado',
    'Una ficha suelta que transmite un golpe. Su altura cambia el alcance y su base, lo fácil que cae.',
  ],
  impactPanel: [
    'Panel de impacto',
    'Un golpe en el brazo largo inclina el panel y envía HIGH. La salida se apaga cuando el panel vuelve.',
  ],
  rockerSwitch: [
    'Interruptor basculante lastrado',
    'Un golpe en el brazo largo inclina el panel y envía HIGH. La salida se apaga cuando el panel vuelve.',
  ],
  cyclingPusher: [
    'Empujador cíclico',
    'El actuador limitado invierte el sentido en cada extremo del recorrido y repite mientras el taller funciona.',
  ],
  cyclingLift: [
    'Elevador cíclico',
    'La plataforma ancha sube y vuelve una y otra vez. Gírala hacia arriba para levantar carga.',
  ],
  camDrive: ['Leva', 'El lóbulo convierte el giro en una elevación repetida cuando toca un seguidor.'],
  camFollower: [
    'Seguidor de leva',
    'Un deslizador corto y libre. Colócalo sobre una leva para seguir el lóbulo y bajar por gravedad.',
  ],
  compactConveyor: [
    'Cinta compacta',
    'Lleva carga ligera sobre un hueco estrecho sin ocupar el espacio de una cinta completa.',
  ],
  ratioLift: [
    'Polipasto de dos ramales',
    'La carga derecha recorre la mitad que la izquierda. Conecta una carga a cada puerto.',
  ],
  tripleLift: [
    'Polipasto de tres ramales',
    'La carga derecha recorre un tercio de lo que recorre la izquierda. Para la misma elevación, el contrapeso debe bajar más.',
  ],
} satisfies PartTexts;
