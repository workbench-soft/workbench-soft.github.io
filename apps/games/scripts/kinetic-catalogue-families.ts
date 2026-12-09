import { SIGNAL_CATEGORIES } from './kinetic-catalogue-signals.ts';
import type { Kind } from '../src/shared/machine.ts';

type Family = readonly [id: string, kinds: readonly [Kind, ...Kind[]]];
type CatalogueCategory = Readonly<{ id: string; target: number; families: readonly Family[] }>;

// Primary M03 role, independent of the editor's category. Sizes, material
// profiles, settings and mirrored versions stay in the same behavior family.
export const CATALOGUE_CATEGORIES: readonly CatalogueCategory[] = [
  {
    id: 'payloads',
    target: 20,
    families: [
      ['rolling-cargo', ['ball', 'marble', 'steel', 'rubber', 'bowling', 'cork', 'woodBall']],
      ['sliding-cargo', ['crate', 'weight', 'brick', 'block', 'hardwoodCube']],
    ],
  },
  {
    id: 'guides',
    target: 24,
    families: [['rigid-guide', ['beam', 'ramp', 'rail', 'shortBeam', 'longBeam', 'wall', 'extendedRail', 'thinGuide']]],
  },
  {
    id: 'materials-and-elasticity',
    target: 16,
    families: [
      ['surface-friction', ['timber', 'grip', 'ice', 'rubberBrake']],
      ['elastic-rebound', ['bumper', 'post', 'trampoline']],
      ['inelastic-landing', ['cushion', 'feltBrake']],
    ],
  },
  {
    id: 'levers-and-joints',
    target: 18,
    families: [
      ['pivoted-beam', ['lever', 'seesaw', 'offsetLever', 'reverseOffsetLever', 'limitedHinge']],
      ['rigid-attachment', ['rigidMount']],
    ],
  },
  {
    id: 'rotation',
    target: 24,
    families: [
      ['surface-drive', ['wheel', 'reverseWheel', 'fastWheel', 'slowWheel']],
      ['sweeping-drive', ['paddle', 'reverseArm', 'longArm', 'spinner']],
      ['powered-gear', ['gearDrive', 'gearTorqueLight', 'gearTorqueHeavy']],
      ['powered-pulley', ['pulleyDrive', 'pulleyTorqueLight', 'pulleyTorqueHeavy']],
      ['free-gear', ['gearSmall', 'gearLarge', 'gearPinion', 'gearGiant']],
      ['free-pulley', ['pulleySmall', 'pulleyLarge', 'pulleyCompact', 'pulleyGiant']],
    ],
  },
  {
    id: 'linear-transmissions',
    target: 14,
    families: [
      ['conveyor', ['conveyor', 'reverseBelt']],
      ['rack-and-pinion', ['rackRail']],
      ['free-carriage', ['slideCarriage']],
      ['driven-carriage', ['linearPusher', 'liftingCarriage']],
      ['rigid-lift', ['rigidLift']],
      ['pressure-cylinder', ['pneumaticPiston', 'pneumaticLift']],
    ],
  },
  {
    id: 'ropes-and-springs',
    target: 14,
    families: [
      ['slack-rope', ['ropeAnchor']],
      ['spring-suspension', ['peg', 'softSpring', 'stiffSpring', 'dampedSpring']],
      ['reeling-winch', ['lightWinch', 'heavyWinch']],
      ['counterweight-pulley', ['liftingBlock']],
    ],
  },
  { id: 'dominoes-and-triggers', target: 12, families: [['domino-chain', ['domino', 'dominoTall', 'dominoHeavy']]] },
  {
    id: 'air-and-magnets',
    target: 14,
    families: [
      ['magnetic-attraction', ['magnet', 'steelMagnet', 'ironMagnet']],
      ['magnetic-repulsion', ['steelRepeller', 'ironRepeller']],
      ['directed-flow', ['fan', 'narrowFan', 'wideFan']],
      ['buoyancy', ['balloon']],
      ['pressure-supply', ['airCompressor', 'strongCompressor']],
    ],
  },
  SIGNAL_CATEGORIES.electrical,
  { id: 'animals-and-toys', target: 12, families: [['hamster-drive', ['hamster']]] },
  { id: 'goals-and-special', target: 12, families: [] },
  SIGNAL_CATEGORIES.combined,
];
