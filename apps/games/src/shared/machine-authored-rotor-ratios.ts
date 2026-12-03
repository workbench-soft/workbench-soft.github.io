import { mission, part, type Authored } from './machine-puzzle-builder.ts';

function ratios(type: 'gear' | 'belt'): Authored {
  const gear = type === 'gear';
  const left = gear ? 432 : 280;
  const right = gear ? 576 : 680;
  const driver = gear ? 'gearDrive' : 'pulleyDrive';
  const small = gear ? 'gearPinion' : 'pulleyCompact';
  const large = gear ? 'gearGiant' : 'pulleyGiant';
  const puzzle = mission(
    gear ? 'Gear speed and reduction' : 'Belt speed and reduction',
    'Drive both receivers from one motor: the compact rotor doubles speed and the large rotor halves speed.',
    gear
      ? 'Mesh the motor between the receivers, 48 pixels from the compact gear and 96 from the large gear.'
      : 'Connect the motor to both pulleys with separate belts. Both receivers rotate in the motor direction.',
    [part('challenge-small', small, left, 300), part('challenge-large', large, right, 300)],
    [
      { id: 'challenge-small', kind: 'spin', x: left, y: 300, spin: -5.6 },
      { id: 'challenge-large', kind: 'spin', x: right, y: 300, spin: -1.35 },
    ],
    { [driver]: 1 },
    [part('solution-drive', driver, 480, 300)],
  );
  return {
    ...puzzle,
    level: { ...puzzle.level, transmissions: 2 },
    solutionWires: [
      ['solution-drive', 'challenge-small'],
      ['solution-drive', 'challenge-large'],
    ],
  };
}

export const ROTOR_RATIOS = [ratios('gear'), ratios('belt')];
