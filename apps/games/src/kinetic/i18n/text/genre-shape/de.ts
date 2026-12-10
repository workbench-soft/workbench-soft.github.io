import type en from './en.ts';

export default {
  length: 'Länge (px)',
  mirrored: 'Gespiegelt',
  resized: 'Länge {length} px. Loslassen zum Übernehmen.',
  applied: 'Länge ist jetzt {length} px.',
  cancelled: 'Längenänderung abgebrochen.',
  notSent: 'Länge nicht gesendet. Neu verbinden und erneut versuchen.',
} satisfies typeof en;
