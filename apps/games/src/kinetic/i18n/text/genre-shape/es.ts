import type en from './en.ts';

export default {
  length: 'Longitud (px)',
  mirrored: 'Reflejada',
  resized: 'Longitud {length} px. Suelta para aplicar.',
  applied: 'Longitud fijada en {length} px.',
  cancelled: 'Cambio de longitud cancelado.',
  notSent: 'Longitud no enviada. Vuelve a conectarte e inténtalo de nuevo.',
} satisfies typeof en;
