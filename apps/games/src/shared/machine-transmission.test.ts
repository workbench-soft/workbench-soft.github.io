import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';

function run(driver: Kind, rotor: Kind, distance: number, linked: boolean) {
  const design: Blueprint = {
    parts: [part('drive', driver, 300, 200), part('rotor', rotor, 300 + distance, 200)],
    links: [],
  };
  if (linked && !applyEdit(design, -1, { t: 'link', from: 'drive', to: 'rotor' })) throw Error('Invalid transmission');
  const live = bodies(design);
  for (let i = 0; i < 180; i++) step(live, design.links);
  return live;
}
describe('Mechanical power transfer', () => {
  it('reverses a meshed gear and scales angular speed by diameter', () => {
    const live = run('gearDrive', 'gearLarge', 80, true);
    expect(live[0].spin).toBeCloseTo(3, 1);
    expect(live[1].spin).toBeCloseTo(-2, 1);
    expect(live[1].x).toBeCloseTo(380, 1);
    expect(live[1].y).toBeCloseTo(200, 1);
  });
  it('transfers pulley rotation in the same direction across a belt', () => {
    const live = run('pulleyDrive', 'pulleySmall', 180, true);
    expect(live[0].spin).toBeCloseTo(-3, 1);
    expect(live[1].spin).toBeCloseTo(-4, 1);
    expect(run('pulleyDrive', 'pulleySmall', 180, false)[1].spin).toBeCloseTo(0);
  });
  it('drives a separated pulley from the Motor wheel and preserves unlinked rotation', () => {
    const [wheel, pulley] = run('wheel', 'pulleySmall', 180, true);
    expect(wheel.spin).toBeCloseTo(-2.4, 1);
    expect(pulley.spin).toBeCloseTo(-3.8, 1);
    const [unlinkedWheel, unlinkedPulley] = run('wheel', 'pulleySmall', 180, false);
    expect(unlinkedWheel.spin).toBeCloseTo(-2.4, 1);
    expect(unlinkedPulley.spin).toBeCloseTo(0);
  });
  it('rejects distant gears and mixed transmissions', () => {
    const design: Blueprint = {
      parts: [part('a', 'gearDrive', 100, 100), part('b', 'gearLarge', 500, 100), part('c', 'pulleySmall', 180, 100)],
      links: [],
    };
    expect(applyEdit(design, -1, { t: 'link', from: 'a', to: 'b' })).toBe(false);
    expect(applyEdit(design, -1, { t: 'link', from: 'a', to: 'c' })).toBe(false);
  });
});
