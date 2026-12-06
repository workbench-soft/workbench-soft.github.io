import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Link } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { closesTransmissionCycle } from './machine-transmission-rules.ts';

const belt = (id: string, from: string, to: string): Link => ({ id, from, to, length: 180, type: 'belt' });

function triangle(): Blueprint {
  return {
    parts: [
      part('drive', 'pulleyDrive', 100, 100),
      part('idler', 'pulleySmall', 280, 100),
      part('load', 'pulleyLarge', 190, 256),
    ],
    links: [belt('a', 'drive', 'idler'), belt('b', 'idler', 'load')],
  };
}

function run(design: Blueprint) {
  const live = bodies(design);
  for (let i = 0; i < 180; i++) step(live, design.links);
  return live;
}

describe('W03 mechanical transmission constraints', () => {
  it('rejects a cyclic edit while permitting separate components', () => {
    const design = triangle();
    expect(closesTransmissionCycle('drive', 'load', design.links)).toBe(true);
    expect(closesTransmissionCycle('load', 'load', design.links)).toBe(true);
    expect(closesTransmissionCycle('other', 'load', design.links)).toBe(false);
    expect(applyEdit(design, -1, { t: 'link', from: 'load', to: 'drive' }, () => 'cycle')).toBe(false);
    expect(design.links).toHaveLength(2);
  });

  it('transmits through an idler with the expected ratio and deterministic reset', () => {
    const design = triangle();
    const live = run(design);
    expect(live[0].spin).toBeCloseTo(-3, 1);
    expect(live[1].spin).toBeCloseTo(-4, 1);
    expect(live[2].spin).toBeCloseTo(-2, 1);
    expect(run(design)).toEqual(live);
  });

  it('ignores redundant or cyclic constraints in a recovered blueprint', () => {
    const design = triangle();
    const reference = run(design);
    design.links.push(belt('cycle', 'load', 'drive'), belt('duplicate', 'idler', 'drive'));
    expect(run(design)).toEqual(reference);
  });

  it('does not let an invalid earlier link exclude a valid later constraint', () => {
    const design = triangle();
    const reference = run(design);
    design.links.unshift({ ...belt('wrong', 'drive', 'load'), type: 'gear' });
    expect(run(design)).toEqual(reference);
  });
});
