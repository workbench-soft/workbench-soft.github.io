import type en from './en.ts';

export default {
  length: 'Longueur (px)',
  mirrored: 'Inversée',
  resized: 'Longueur {length} px. Relâchez pour appliquer.',
  applied: 'Longueur réglée à {length} px.',
  cancelled: 'Changement de longueur annulé.',
  notSent: 'Longueur non envoyée. Reconnectez-vous et réessayez.',
} satisfies typeof en;
