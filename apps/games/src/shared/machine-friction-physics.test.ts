import { describe, expect, it } from 'vitest';
import { bodies, PARTS, STEP } from './machine.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { drivenThrough } from './machine-transmission-evidence.ts';
import { frictionSamples } from './machine-friction-evidence.ts';
import { advancePair, frictionCircuit, frictionPair } from './machine-friction-fixture.ts';

describe('W03 bounded friction coupling', () => {
  it.each([false, true])('caps actual clutch impulse with unequal radii, reversed link %s', (reverse) => {
    const pair = frictionPair('pulleyLarge', 'lightFrictionClutch', reverse);
    for (const entry of pair.entries) entry.body.setAngularDamping(0);
    pair.entries[0].body.setAngularVelocity(12);
    pair.live[1].clutchTorque = 2;
    const inertia = pair.entries[1].body.getInertia();
    pair.update();
    pair.world.step(STEP);
    expect(pair.entries[1].body.getAngularVelocity()).toBeCloseTo((2 * STEP) / inertia, 12);
    const sample = frictionSamples(pair.world)[0];
    expect(Math.abs(reverse ? sample.torqueA : sample.torqueB)).toBeCloseTo(2, 12);
    expect(sample.powerA + sample.powerB).toBeLessThanOrEqual(0);
    advancePair(pair, 600);
    const [a, b] = pair.entries.map((entry) => entry.body.getAngularVelocity());
    expect(a).toBeGreaterThan(0);
    expect(b / a).toBeCloseTo(PARTS.pulleyLarge.w / PARTS.lightFrictionClutch.w, 2);
  });

  it('uses the lower endpoint limit and requires both clutch inputs', () => {
    const pair = frictionPair('heavyFrictionClutch', 'lightFrictionClutch');
    pair.entries[0].body.setAngularVelocity(10);
    pair.live[0].clutchTorque = 1;
    pair.update();
    pair.world.step(STEP);
    expect(Math.abs(frictionSamples(pair.world)[0].torqueA)).toBeCloseTo(1, 12);
    pair.active.delete('b');
    const before = pair.entries.map((entry) => entry.body.getAngularVelocity());
    pair.update();
    expect(pair.entries.map((entry) => entry.body.getAngularVelocity())).toEqual(before);
    expect(frictionSamples(pair.world)).toEqual([]);
  });

  it('releases, coasts, and re-engages without preserving a disconnected causal route', () => {
    const pair = frictionPair();
    advancePair(pair, 120);
    expect(pair.entries[1].body.getAngularVelocity()).toBeGreaterThan(2.8);
    expect(drivenThrough(pair.live, 'b', 'pulleyTorqueHeavy')).toBe(true);
    pair.active.clear();
    advancePair(pair, 60);
    expect(pair.entries[1].body.getAngularVelocity()).toBeGreaterThan(2);
    expect(drivenThrough(pair.live, 'b', 'pulleyTorqueHeavy')).toBe(false);
    expect(frictionSamples(pair.world)).toEqual([]);
    pair.active.add('b');
    advancePair(pair, 120);
    expect(pair.entries[1].body.getAngularVelocity()).toBeGreaterThan(2.8);
    expect(drivenThrough(pair.live, 'b', 'pulleyTorqueHeavy')).toBe(true);
  });

  it('slips between opposing motors and reproduces reset and replay', () => {
    const design = frictionCircuit();
    const live = bodies(design);
    for (let tick = 0; tick < 600; tick++) step(live, design.links);
    expect(live[0].spin).toBeCloseTo(3, 2);
    expect(live[2].spin).toBeCloseTo(-3, 2);
    expect(
      live.every((item) => Number.isFinite(item.a) && Number.isFinite(item.spin) && Math.abs(item.spin) <= 3.1),
    ).toBe(true);
    expect(replayRun(design, -1, 600)).toEqual(live);
    const reset = bodies(design);
    for (let tick = 0; tick < 600; tick++) step(reset, design.links);
    expect(reset).toEqual(live);
  });
});
