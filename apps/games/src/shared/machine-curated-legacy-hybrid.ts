import { legacyMission as mission } from './machine-curated-legacy-builder.ts';

export const LEGACY_HYBRID = [
  mission(
    -59,
    7,
    'Apprentice',
    ['register', 'tick delay'],
    'A register delays a clock edge by exactly one physics tick.',
    'A register preserves the previous tick rather than the current input.',
    'Put the register between the clock and the wheel.',
  ),
  mission(
    -41,
    9,
    'Inventor',
    ['clutch', 'sensor', 'belt'],
    'Power crosses an engaged clutch after permission.',
    'A clutch separates power availability from power transmission.',
    'Connect the signal to the clutch and route the belt through it.',
  ),
];
