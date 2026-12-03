import { mission, part, type Authored } from './machine-puzzle-builder.ts';

const puzzle = mission(
  'Rotation into motion',
  'Convert motor rotation to linear rack travel. Move the rack into the receiver on the right.',
  'Place a motor gear at (480, 344), below the centre of the rack, and connect them.',
  [part('challenge-rack', 'rackRail', 480, 300)],
  [{ id: 'challenge-rack', kind: 'deliver', x: 600, y: 300 }],
  { gearDrive: 1 },
  [part('solution-drive', 'gearDrive', 480, 344)],
);

export const RACK_MISSION: Authored = {
  ...puzzle,
  level: { ...puzzle.level, transmissions: 1 },
  solutionWires: [['solution-drive', 'challenge-rack']],
};
