import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: 'Délai (60 tics = 1 seconde)',
    switchOn: 'État initial de l’interrupteur',
    driveSpeed: 'Vitesse d’entraînement (rad/s)',
    driveTorque: 'Couple maximal (N m)',
    springFrequency: 'Fréquence du ressort (Hz)',
    springDamping: 'Taux d’amortissement du ressort',
    slideTravel: 'Course maximale (px)',
    slideSpeed: 'Vitesse de course (px/s)',
    slideForce: 'Force maximale (N)',
    winchSpeed: 'Vitesse du câble (px/s)',
    winchForce: 'Force de traction maximale (N)',
    winchMinimum: 'Cible minimale du câble (px)',
    clutchTorque: 'Couple d’embrayage max. par courroie (N m)',
  },
  materials: {
    Brass: 'Laiton',
    Wood: 'Bois',
    Glass: 'Verre',
    Steel: 'Acier',
    Rubber: 'Caoutchouc',
    Cork: 'Liège',
    Iron: 'Fer',
    Brick: 'Brique',
    Foam: 'Mousse',
    Ice: 'Glace',
    Felt: 'Feutre',
  },
} satisfies PartTerms;
