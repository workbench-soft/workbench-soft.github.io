import { beforeAll, describe, expect, it } from 'vitest';
import { beginEventTick, physicsEventTrace } from '../machine-physics-events.ts';
import { bodies, type Blueprint, type Kind, type Link } from '../machine.ts';
import { makeConnection } from '../machine-wires.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { at, bothWorlds, intoDepth, wire } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const hose = (from: string, to: string): Link => ({ id: from + to, from, to, type: 'hose', length: 100 });

function circuit(piston: Kind, a: number, switchOn: boolean, source: Kind = 'airCompressor'): Blueprint {
  const parts = [
    at('tank', source, 0, 200),
    at('valve', 'airValve', 100, 200),
    at('switch', 'manualSwitch', 0, 50, 0, { switchOn }),
    at('piston', piston, 200, 200, a),
  ];
  return { parts, links: [hose('tank', 'valve'), hose('valve', 'piston'), wire('switch', 'valve')] };
}

describe('air pressure in depth', () => {
  it.each([
    ['pneumaticPiston', 0, true, 40],
    ['pneumaticPiston', 0, true, 200],
    ['pneumaticPiston', 0, false, 200],
    ['pneumaticLift', -Math.PI / 2, true, 60],
    ['pneumaticLift', -Math.PI / 2, false, 60],
  ] as const)('moves %s at angle %s like in 2D (valve open: %s, tick %s)', (kind, a, on, ticks) => {
    const design = circuit(kind, a, on);
    expect(spatialDesignIssue(intoDepth(design))).toBeUndefined();
    const { flat, deep } = bothWorlds(design, ticks)('piston');
    expect(Math.hypot(deep.along - flat.along, deep.y - flat.y)).toBeLessThan(4);
  });

  it('springs back when the valve vents, and leaves pressure evidence', () => {
    const { parts, links } = intoDepth(circuit('pneumaticPiston', 0, true));
    const live = bodies({ space: 'spatial', parts, links });
    const piston = live.find(({ id }) => id === 'piston')!;
    for (let tick = 0; tick < 120; tick++) {
      beginEventTick(live);
      stepSpatial(live, links);
    }
    expect(piston.z).toBeGreaterThan(340);
    expect(JSON.stringify(physicsEventTrace(live))).toContain('pneumatic-pressure');
    live.find(({ id }) => id === 'switch')!.switchOn = false;
    for (let tick = 0; tick < 240; tick++) stepSpatial(live, links);
    expect(piston.z).toBeLessThan(215);
  });

  it('measures a hose through depth and refuses one that is too long', () => {
    const tank = at('tank', 'airCompressor', 0, 0, 0, { z: 0 });
    const hoseTo = (z: number) =>
      makeConnection(tank, at('p', 'pneumaticPiston', 300, 0, 0, { z }), [], -1, 'h', undefined, undefined, 'spatial');
    expect(hoseTo(400)?.length).toBe(500);
    expect(hoseTo(700)).toBeUndefined();
  });
});
