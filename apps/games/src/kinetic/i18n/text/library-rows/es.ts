import { forms } from '../../count-text.ts';
import type en from './en.ts';

export default {
  families: {
    balls: 'Bolas',
    planks: 'Tablas y rieles',
    blocks: 'Bloques y pesos',
    motors: 'Motores y transmisiones',
    linkages: 'Uniones mecánicas',
    electricity: 'Electricidad',
    air: 'Aire e imanes',
    targets: 'Objetivos y contenedores',
    toys: 'Juguetes',
  },
  notInMission: 'No está en esta misión',
  left: forms('Queda {n}', 'Quedan {n}'),
  sceneLimit: 'Límite de la escena alcanzado',
  dragCancelled: 'Colocación cancelada porque cambió el taller o la vista previa.',
} satisfies typeof en;
