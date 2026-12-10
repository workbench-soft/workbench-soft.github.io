import type en from './en.ts';

export default {
  length: 'Lengde (px)',
  mirrored: 'Speilvendt',
  resized: 'Lengde {length} px. Slipp for å bruke.',
  applied: 'Lengden er nå {length} px.',
  cancelled: 'Endring av lengde avbrutt.',
  notSent: 'Lengden ble ikke sendt. Koble til igjen og prøv på nytt.',
} satisfies typeof en;
