import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: 'Forsinkelse (60 tikk = 1 sekund)',
    switchOn: 'Bryterens startstilling',
    driveSpeed: 'Drivfart (rad/s)',
    driveTorque: 'Største dreiemoment (N m)',
    springFrequency: 'Fjærfrekvens (Hz)',
    springDamping: 'Fjærdemping',
    slideTravel: 'Største slag (px)',
    slideSpeed: 'Slagfart (px/s)',
    slideForce: 'Største kraft (N)',
    winchSpeed: 'Vaierfart (px/s)',
    winchForce: 'Største trekkraft (N)',
    winchMinimum: 'Korteste vaierlengde (px)',
    clutchTorque: 'Største clutchmoment per reim (N m)',
  },
  materials: {
    Brass: 'Messing',
    Wood: 'Tre',
    Glass: 'Glass',
    Steel: 'Stål',
    Rubber: 'Gummi',
    Cork: 'Kork',
    Iron: 'Jern',
    Brick: 'Murstein',
    Foam: 'Skum',
    Ice: 'Is',
    Felt: 'Filt',
  },
} satisfies PartTerms;
