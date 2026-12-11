import type { PartTerms } from '../../../part-terms-copy.ts';

export default {
  parameters: {
    delayTicks: 'Verzögerung (60 Ticks = 1 Sekunde)',
    switchOn: 'Startzustand des Schalters',
    driveSpeed: 'Antriebstempo (rad/s)',
    driveTorque: 'Höchstes Drehmoment (N m)',
    springFrequency: 'Federfrequenz (Hz)',
    springDamping: 'Dämpfungsgrad der Feder',
    slideTravel: 'Größter Weg (px)',
    slideSpeed: 'Fahrtempo (px/s)',
    slideForce: 'Höchste Kraft (N)',
    winchSpeed: 'Seiltempo (px/s)',
    winchForce: 'Höchste Zugkraft (N)',
    winchMinimum: 'Kürzeste Seillänge (px)',
    clutchTorque: 'Höchstes Kupplungsmoment je Riemen (N m)',
  },
  materials: {
    Brass: 'Messing',
    Wood: 'Holz',
    Glass: 'Glas',
    Steel: 'Stahl',
    Rubber: 'Gummi',
    Cork: 'Kork',
    Iron: 'Eisen',
    Brick: 'Ziegel',
    Foam: 'Schaumstoff',
    Ice: 'Eis',
    Felt: 'Filz',
  },
} satisfies PartTerms;
