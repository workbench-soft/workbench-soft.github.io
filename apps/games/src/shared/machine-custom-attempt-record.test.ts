import { describe, expect, it } from 'vitest';
import { REPLAY_ENGINE } from './machine-checkpoint.ts';
import { createPlayerAttempt, parsePlayerSession } from './machine-custom-attempt-record.ts';
import { part } from './machine-puzzle-builder.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';

const challenge: PlayerChallenge = {
  schemaVersion: 1,
  kind: 'kinetic-player-challenge',
  engine: REPLAY_ENGINE,
  maxTicks: 900,
  level: {
    title: 'Catch',
    description: 'Catch the ball.',
    parts: [part('challenge-0', 'ball', 480, 100)],
    goals: [{ kind: 'deliver', id: 'challenge-0', x: 480, y: 270, maxSpeed: 35 }],
    inventory: { beam: 2 },
    budget: 2,
  },
};

describe('W12 portable player attempt recovery', () => {
  it('opens a bare challenge and restores a saved construction without sharing object references', () => {
    const initial = parsePlayerSession(JSON.stringify(challenge));
    expect(initial.placed).toEqual([]);
    const beam = part('player-0', 'beam', 480, 300);
    const attempt = createPlayerAttempt(challenge, [beam]);
    const restored = parsePlayerSession(JSON.stringify(attempt));
    expect(restored).toEqual(attempt);
    expect(restored.placed[0]).not.toBe(beam);
    expect(restored.challenge.level.parts[0]).not.toBe(challenge.level.parts[0]);
  });

  it('rejects fabricated results, altered locked parts, foreign inventory and duplicate IDs', () => {
    const beam = part('player-0', 'beam', 480, 300);
    const attempt = createPlayerAttempt(challenge, [beam]);
    expect(() => parsePlayerSession(JSON.stringify({ ...attempt, won: true }))).toThrow(
      'Invalid or unsupported player attempt.',
    );
    expect(() => createPlayerAttempt(challenge, [part('challenge-0', 'beam', 0, 0)])).toThrow(
      'Invalid or duplicate player part.',
    );
    expect(() => createPlayerAttempt(challenge, [beam, beam])).toThrow('Invalid or duplicate player part.');
    expect(() => createPlayerAttempt(challenge, [part('player-1', 'ball', 0, 0)])).toThrow(
      'That part is not available in the inventory.',
    );
  });
});
