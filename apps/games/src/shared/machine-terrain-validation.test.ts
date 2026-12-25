import { describe, expect, it } from 'vitest';
import type { Level } from './machine-level-types.ts';
import { terrainIssue } from './machine-terrain-validation.ts';
import { migrateLevelTerrain } from './machine-terrain-migrate.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';
import { missionIssue } from './machine-mission-validation.ts';

const level: Level = {
  title: 'Walls',
  description: 'Walls and zones.',
  budget: 1,
  parts: [{ id: 'challenge-ball', kind: 'ball', x: 100, y: 100, a: 0 }],
  goals: [{ id: 'challenge-ball', kind: 'hole', x: 400, y: 400 }],
  terrain: [{ id: 'wall-a', shape: 'box', material: 'stone', x: 200, y: 200, size: { w: 100, h: 20 } }],
  zones: [{ id: 'keep-out', kind: 'noBuild', x: 300, y: 300, size: { w: 50, h: 50 } }],
  tunnels: [
    {
      id: 'tube',
      path: [
        { x: 0, y: 500 },
        { x: 300, y: 500 },
      ],
      inner: { w: 60, h: 60 },
      wall: 12,
      niches: [{ at: 100, side: 'right', depth: 30, accepts: ['bumper'] }],
    },
  ],
};

describe('W17 CH01 terrain schema', () => {
  it('accepts a level with walls, zones, a tunnel and a hole', () => {
    expect(terrainIssue(level)).toBeUndefined();
    expect(missionIssue({ level, solution: [] })).toBeUndefined();
  });

  it('rejects broken terrain with a stable reason', () => {
    const wall = level.terrain![0];
    expect(terrainIssue({ ...level, terrain: [wall, wall] })).toBe('invalid or duplicate terrain ID');
    expect(
      terrainIssue({
        ...level,
        terrain: [
          {
            ...wall,
            shape: 'polygon',
            points: [
              [0, 0],
              [10, 0],
              [10, 10],
              [5, 2],
            ],
          },
        ],
      }),
    ).toBe('terrain polygon must be convex');
    expect(terrainIssue({ ...level, terrain: [{ ...wall, z: 4 }] })).toBe('depth in a planar level');
    expect(terrainIssue({ ...level, zones: [{ id: 'g', kind: 'gate', x: 0, y: 0, size: { w: 9, h: 9 } }] })).toBe(
      'gate order mismatch',
    );
    expect(terrainIssue({ ...level, terrainVersion: 2 as 1 })).toBe('unknown terrain version');
    expect(terrainIssue({ ...level, goals: [{ ...level.goals[0], settleTicks: 0 }] })).toBe(
      'invalid hole settle ticks',
    );
    const tunnel = level.tunnels![0];
    expect(terrainIssue({ ...level, tunnels: [{ ...tunnel, niches: [{ ...tunnel.niches![0], side: 'top' }] }] })).toBe(
      'invalid niche side',
    );
    expect(terrainIssue({ ...level, adjustable: [{ partId: 'solution-x', dof: 'rotate', min: -1, max: 1 }] })).toBe(
      'adjustable part must be locked',
    );
  });

  it('migrates unversioned terrain to version 1 and leaves old levels alone', () => {
    expect(migrateLevelTerrain(level).terrainVersion).toBe(1);
    const old: Level = {
      ...level,
      terrain: undefined,
      zones: undefined,
      tunnels: undefined,
      goals: [{ id: 'challenge-ball', kind: 'deliver', x: 1, y: 1 }],
    };
    expect(migrateLevelTerrain(old)).toBe(old);
    expect(resolveTerrain(old)).toEqual({ terrain: [], breakable: [], zones: [], sockets: [] });
  });

  it('resolves tunnels and hole cups into one terrain list', () => {
    const resolved = resolveTerrain(level);
    expect(resolved.sockets.map((socket) => socket.id)).toEqual(['tube-niche-0']);
    expect(resolved.terrain.some((piece) => piece.id === 'hole-challenge-ball-b')).toBe(true);
    expect(resolved.zones.map((zone) => zone.id)).toEqual(['keep-out', 'tube-inside-0']);
  });
});
