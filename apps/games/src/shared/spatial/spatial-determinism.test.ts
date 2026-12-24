import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { isBlueprint } from '../machine-blueprint-schema.ts';
import { bodies } from '../machine.ts';
import { loadRapier } from './rapier-load.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { determinismReport } from './spatial-determinism-report.ts';
import { FIXTURE_COUNT, fixtureHashes, spatialFixture } from './spatial-fixtures.ts';
import { poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS } from './spatial-powered-rotor-fixture.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { stepSpatial } from './spatial-world.ts';

const golden = JSON.parse(readFileSync(new URL('./spatial-determinism.json', import.meta.url), 'utf8'));

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

describe('spatial Rapier world (S3D02)', () => {
  it('builds 20 valid spatial fixtures', () => {
    for (let n = 0; n < FIXTURE_COUNT; n++) expect(isBlueprint(spatialFixture(n))).toBe(true);
  });

  it('reproduces the recorded position hashes at ticks 60, 600 and 3600', () => {
    expect(determinismReport()).toEqual(golden.hashes);
  }, 120_000);

  it('preserves powered rotor poses after checkpoints during drive and coasting', () => {
    expect(isBlueprint(poweredRotorFixture)).toBe(true);
    expect(fixtureHashes(poweredRotorFixture, POWERED_ROTOR_CHECKPOINTS)).toEqual(fixtureHashes(poweredRotorFixture));
  });

  it('gives the same result whatever the order of the parts array', () => {
    const design = spatialFixture(3);
    const a = bodies(design);
    const b = bodies({ ...design, parts: design.parts.toReversed() });
    for (let i = 0; i < 300; i++) [a, b].forEach((live) => stepSpatial(live));
    expect(positionHash(b)).toBe(positionHash(a));
  });

  it('continues a restored snapshot exactly like the run that never stopped', () => {
    const straight = bodies(spatialFixture(5));
    const resumed = bodies(spatialFixture(5));
    for (let i = 0; i < 300; i++) [straight, resumed].forEach((live) => stepSpatial(live));
    const saved = takeSpatialSnapshot(resumed);
    for (let i = 0; i < 100; i++) stepSpatial(resumed);
    restoreSpatialSnapshot(resumed, saved);
    for (let i = 0; i < 300; i++) [straight, resumed].forEach((live) => stepSpatial(live));
    expect(positionHash(resumed)).toBe(positionHash(straight));
  });

  it('moves bodies in depth, not only on the sheet', () => {
    const live = bodies(spatialFixture(7));
    const start = live.map((p) => p.z ?? 0);
    for (let i = 0; i < 240; i++) stepSpatial(live);
    expect(live.some((p, i) => Math.abs((p.z ?? 0) - start[i]) > 1)).toBe(true);
  });
});
