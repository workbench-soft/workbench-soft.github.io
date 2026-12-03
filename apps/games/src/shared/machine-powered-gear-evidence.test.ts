import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { drivenThrough } from './machine-transmission-evidence.ts';
import type { Level } from './machine-level-types.ts';

function fixture(source: 'required' | 'bypass', connected: boolean, distance = 80) {
  const design: Blueprint = {
    parts: [
      { ...part('required', 'manualSwitch', 100, 100), switchOn: true },
      { ...part('bypass', 'manualSwitch', 200, 100), switchOn: true },
      part('drive', 'switchedGear', 400, 300),
      part('receiver', 'gearLarge', 400 + distance, 300),
    ],
    links: [],
  };
  if (!applyEdit(design, -1, { t: 'link', from: source, to: 'drive' }, () => 'wire'))
    throw Error('Invalid fixture wire');
  // Also exercise malformed imported mechanical links, which must never install a joint.
  if (connected) design.links.push({ id: 'gear', from: 'drive', to: 'receiver', length: distance, type: 'gear' });
  const live = bodies(design);
  for (let i = 0; i < 120; i++) step(live, design.links);
  return live;
}

const level: Level = {
  title: 'Source-specific drive',
  description: 'Only the required source and connected gear train count.',
  budget: 4,
  parts: [],
  goals: [
    {
      id: 'receiver',
      kind: 'spin',
      x: 480,
      y: 300,
      spin: -1.8,
      via: ['manualSwitch', 'switchedGear'],
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'signal-high',
            sourceId: 'required',
            targetId: 'drive',
            sourcePort: 'signal-out',
            targetPort: 'signal-in',
          },
        ],
      },
    },
  ],
};

describe('Powered gear objective bypass protection', () => {
  it('requires a specific active source and an actual mechanical connection', () => {
    const proper = fixture('required', true);
    expect(proper[3].spin).toBeCloseTo(-2, 1);
    expect(evaluateLevelGoals(level, proper)).toBe(true);
    const bypass = fixture('bypass', true);
    expect(bypass[3].spin).toBeCloseTo(-2, 1);
    expect(evaluateLevelGoals(level, bypass)).toBe(false);
    const absent = fixture('required', false);
    expect(drivenThrough(absent, 'receiver', 'switchedGear')).toBe(false);
    expect(evaluateLevelGoals(level, absent)).toBe(false);
    const invalid = fixture('required', true, 200);
    expect(drivenThrough(invalid, 'receiver', 'switchedGear')).toBe(false);
    expect(evaluateLevelGoals(level, invalid)).toBe(false);
  });
});
