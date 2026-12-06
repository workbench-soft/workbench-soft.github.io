import { describe, expect, it } from 'vitest';
import { frictionChain } from './machine-friction-chain-fixture.ts';
import { frictionSamples } from './machine-friction-evidence.ts';

describe('W03 loaded friction chains', () => {
  it.each([1, 4, 8, 16])('retains rated speed through %s under-limit clutches in either insertion order', (count) => {
    for (const reverse of [false, true]) {
      const chain = frictionChain(count, reverse);
      chain.advance(1800);
      for (const { body } of chain.entries) expect(body.getAngularVelocity()).toBeCloseTo(-3, 6);
      for (const sample of frictionSamples(chain.world)) expect(Math.abs(sample.torqueA)).toBeLessThan(24);
      const relativeAngles = chain.entries.map(({ body }) => body.getAngle() - chain.entries[0].body.getAngle());
      chain.advance(300);
      chain.entries.forEach(({ body }, i) =>
        expect(body.getAngle() - chain.entries[0].body.getAngle()).toBeCloseTo(relativeAngles[i], 6),
      );
    }
  });

  it('transmits in the opposite direction and slips only once the rating is exceeded', () => {
    const rated = frictionChain(8);
    for (const { axle, model } of rated.entries) {
      if (model.kind === 'pulleyDrive') axle!.setMotorSpeed(3);
      if (model.kind === 'pulleyTorqueLight') axle!.setMotorSpeed(-3);
    }
    rated.advance(1800);
    for (const { body } of rated.entries) expect(body.getAngularVelocity()).toBeCloseTo(3, 6);
    const overloaded = frictionChain(4, false, 'lightFrictionClutch');
    overloaded.advance(1800);
    expect(overloaded.entries[0].body.getAngularVelocity()).toBeCloseTo(-3, 6);
    expect(overloaded.entries.at(-1)!.body.getAngularVelocity()).toBeCloseTo(3, 6);
    const samples = frictionSamples(overloaded.world);
    expect(samples.some((sample) => Math.abs(sample.torqueA) > 3.999)).toBe(true);
    expect(samples.every((sample) => Math.abs(sample.torqueA) <= 4 + 1e-12)).toBe(true);
  });
});
