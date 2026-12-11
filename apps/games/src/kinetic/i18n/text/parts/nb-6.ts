import type { PartTexts } from '../../../part-text-copy.ts';

export default {
  beltClutch: [
    'Signalstyrt reimclutch',
    'Koble til reimer og en signalinngang. HIGH kobler inn reimene, LOW slipper dem, så lastene ruller fritt.',
  ],
  gearDrive: ['Motortannhjul', 'Drevet aksel. Koble til passende rotorer for å overføre dreiemoment.'],
  gearSmall: ['Lite tannhjul', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  gearLarge: ['Stort tannhjul', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  pulleyDrive: ['Motorskive', 'Drevet aksel. Koble til passende rotorer for å overføre dreiemoment.'],
  pulleySmall: ['Liten reimskive', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  pulleyLarge: ['Stor reimskive', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  gearPinion: ['Kompakt drev (32 px)', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  gearGiant: ['Stort nedgiringshjul (128 px)', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  pulleyCompact: ['Kompakt reimskive (32 px)', 'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.'],
  pulleyGiant: [
    'Stor nedgiringsskive (128 px)',
    'Fri aksel. Koble til en annen passende rotor for å overføre rotasjon.',
  ],
  switchedGear: ['Styrt motortannhjul', 'Overfører dreiemoment bare mens den elektriske inngangen er på.'],
  switchedPulley: ['Styrt motorskive', 'Driver en reim bare mens den elektriske inngangen er på.'],
  flywheel: [
    'Svinghjul',
    'En tung fri rotor lagrer rotasjonsfart. Koble den med reim for å holde bevegelsen gående gjennom en pause i drivet.',
  ],
  ratchetPulley: ['Sperrehjulskive', 'Går mot klokka. Last motsatt vei flytter den høyst én tann før sperren holder.'],
} satisfies PartTexts;
