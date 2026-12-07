import { REPLAY_ENGINE } from '../shared/machine-checkpoint.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';

export function customAttemptFixture(): PlayerChallenge {
  return {
    schemaVersion: 1,
    kind: 'kinetic-player-challenge',
    engine: REPLAY_ENGINE,
    maxTicks: 900,
    level: {
      title: 'Catch',
      description: 'Catch the ball.',
      parts: [part('challenge-0', 'ball', 480, 100)],
      goals: [{ kind: 'deliver', id: 'challenge-0', x: 480, y: 270, maxSpeed: 35 }],
      budget: 1,
      inventory: { beam: 1 },
    },
  };
}
