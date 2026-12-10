import { TOY_CATEGORY } from './kinetic-catalogue-toys.ts';
import { FIRE_CATEGORY } from './kinetic-catalogue-fire.ts';
import { GOAL_CATEGORY } from './kinetic-catalogue-goals.ts';
import { LINEAR_CATEGORY } from './kinetic-catalogue-linear.ts';
import { PASSIVE_CATEGORIES } from './kinetic-catalogue-passive.ts';
import { SIGNAL_CATEGORIES } from './kinetic-catalogue-signals.ts';
import type { Kind } from '../src/shared/machine.ts';

type Family = readonly [id: string, kinds: readonly [Kind, ...Kind[]]];
type CatalogueCategory = Readonly<{ id: string; target: number; families: readonly Family[] }>;

// Primary M03 role, independent of the editor's category. Sizes, material
// profiles, settings and mirrored versions stay in the same behavior family.
export const CATALOGUE_CATEGORIES: readonly CatalogueCategory[] = [
  ...PASSIVE_CATEGORIES,
  {
    id: 'levers-and-joints',
    target: 18,
    families: [
      [
        'pivoted-beam',
        ['lever', 'seesaw', 'offsetLever', 'reverseOffsetLever', 'limitedHinge', 'compactSeesaw', 'shallowSeesaw'],
      ],
      ['rigid-attachment', ['rigidMount']],
      ['one-direction-hinge', ['compactSwingDoor', 'wideSwingDoor', 'reverseSwingDoor', 'narrowSwingDoor']],
      ['counterbalanced-pivot', ['lightCounterLever', 'heavyCounterLever', 'reverseCounterLever']],
      ['pendulum', ['shortPendulum', 'longPendulum', 'heavyPendulum']],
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
      ['inertial-storage', ['flywheel']],
      ['ratchet', ['ratchetPulley']],
      ['belt-runner', ['runnerWheel', 'bumpRunner', 'drumTreadmill', 'handCrank']],
      ['belt-generator', ['beltGenerator']],
      ['wind-rotor', ['windmill', 'beltFan']],
    ],
  },
  LINEAR_CATEGORY,
  {
    id: 'ropes-and-springs',
    target: 14,
    families: [
      ['slack-rope', ['ropeAnchor', 'shortSlackAnchor', 'longSlackAnchor']],
      ['spring-suspension', ['peg', 'softSpring', 'stiffSpring', 'dampedSpring']],
      ['reeling-winch', ['lightWinch', 'heavyWinch']],
      ['counterweight-pulley', ['liftingBlock', 'ratioLift', 'tripleLift']],
      ['preloaded-compression', ['launchSpring']],
      ['preloaded-tension', ['retractSpring']],
      ['slack-pulley', ['slackLiftingBlock', 'slackRatioLift']],
      ['spring-catapult', ['springCatapult', 'longCatapult']],
      ['articulated-chain', ['chainBead', 'heavyChainLink']],
    ],
  },
  {
    id: 'dominoes-and-triggers',
    target: 12,
    families: [
      [
        'domino-chain',
        [
          'domino',
          'dominoTall',
          'dominoHeavy',
          'miniDomino',
          'narrowDomino',
          'broadDomino',
          'lowDomino',
          'gripDomino',
          'leadDomino',
        ],
      ],
      ['pivot-trigger', ['impactPanel', 'rockerSwitch']],
      ['release-latch', ['releaseLatch']],
    ],
  },
  {
    id: 'air-and-magnets',
    target: 14,
    families: [
      ['magnetic-attraction', ['magnet', 'steelMagnet', 'ironMagnet']],
      ['magnetic-repulsion', ['steelRepeller', 'ironRepeller', 'mixedMetalRepeller']],
      ['directed-flow', ['fan', 'narrowFan', 'wideFan', 'precisionJet', 'gentleFan']],
      ['buoyancy', ['balloon']],
      ['pressure-supply', ['airCompressor', 'strongCompressor']],
    ],
  },
  SIGNAL_CATEGORIES.electrical,
  TOY_CATEGORY,
  GOAL_CATEGORY,
  SIGNAL_CATEGORIES.combined,
  FIRE_CATEGORY,
];
