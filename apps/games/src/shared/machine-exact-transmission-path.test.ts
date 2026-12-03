import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { drivenThrough, drivenThroughIds } from './machine-transmission-evidence.ts';

function chain(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('drive', 'gearDrive', 350, 300),
      part('idler', 'gearSmall', 406, 300),
      part('receiver', 'gearLarge', 478, 300),
      part('branch', 'gearSmall', 294, 300),
    ],
    links: [],
  };
  for (const [from, to] of [
    ['drive', 'idler'],
    ['idler', 'receiver'],
    ['drive', 'branch'],
  ]) {
    if (!applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to)) throw Error('Invalid test link');
  }
  return design;
}

describe('W02 exact mechanical transmission paths', () => {
  it('requires intermediate rotors in source-to-receiver order and excludes side branches', () => {
    const design = chain();
    const live = bodies(design);
    for (let tick = 0; tick < 180; tick++) step(live, design.links);
    expect(live[2].spin).toBeCloseTo(2, 1);
    expect(drivenThroughIds(live, 'receiver', ['drive', 'idler'])).toBe(true);
    expect(drivenThroughIds(live, 'receiver', ['idler'])).toBe(true);
    expect(drivenThroughIds(live, 'receiver', ['idler', 'drive'])).toBe(false);
    expect(drivenThroughIds(live, 'receiver', ['branch'])).toBe(false);
    expect(drivenThroughIds(live, 'receiver', ['receiver'])).toBe(false);
    expect(drivenThroughIds(bodies(design), 'receiver', ['drive', 'idler'])).toBe(false);
    expect(drivenThrough(live, 'receiver', 'gearDrive')).toBe(true);
    expect(drivenThrough(live, 'receiver', 'gearSmall')).toBe(false);
  });

  it('does not count disengaged clutch rotors as a connected path', () => {
    const design: Blueprint = {
      parts: [
        part('drive', 'pulleyTorqueHeavy', 280, 300),
        part('clutch', 'beltClutch', 480, 300),
        part('receiver', 'pulleySmall', 680, 300),
        part('clock', 'clock', 480, 100),
      ],
      links: [],
    };
    for (const [from, to] of [
      ['drive', 'clutch'],
      ['clutch', 'receiver'],
      ['clock', 'clutch'],
    ]) {
      if (!applyEdit(design, -1, { t: 'link', from, to }, () => from + '-' + to)) throw Error('Invalid clutch link');
    }
    const live = bodies(design);
    step(live, design.links);
    expect(drivenThroughIds(live, 'receiver', ['drive', 'clutch'])).toBe(true);
    for (let tick = 1; tick < 31; tick++) step(live, design.links);
    expect(drivenThroughIds(live, 'receiver', ['drive', 'clutch'])).toBe(false);
    for (let tick = 31; tick < 61; tick++) step(live, design.links);
    expect(drivenThroughIds(live, 'receiver', ['drive', 'clutch'])).toBe(true);
  });
});
