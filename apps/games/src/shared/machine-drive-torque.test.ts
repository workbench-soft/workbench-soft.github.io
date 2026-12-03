import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, isPart, STEP, type Part } from './machine.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { partSignature } from './machine-part-settings.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { replayRun } from './machine-replay.ts';
import { step } from './machine-physics.ts';

const drive: Part = { id: 'drive', kind: 'gearTorqueHeavy', x: 300, y: 300, a: 0, driveTorque: 1.5 };

describe('W02 configurable motor torque', () => {
  it('validates bounds, persistence and sandbox-only edits', () => {
    expect(isPart(drive)).toBe(true);
    for (const value of [0, 241, NaN, Infinity, null, '8']) {
      expect(isPart({ ...drive, driveTorque: value })).toBe(false);
    }
    expect(isPart({ ...drive, kind: 'gearSmall' })).toBe(false);
    const design = { parts: [drive], links: [] };
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part: drive })).toBe(false);
    expect(mechanicalRunIssue(design, 0)).toBe('Custom drive torque is available only in the sandbox.');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    expect(partSignature(drive)).not.toEqual(partSignature({ ...drive, driveTorque: 8 }));
  });

  it('applies the actual joint torque cap, preserves defaults and replays the same run', () => {
    const world = new World();
    const entries = createEntries(world, bodies({ parts: [drive], links: [] }));
    expect(entries[0].axle?.getMaxMotorTorque()).toBe(1.5);
    world.step(STEP);
    expect(Math.abs(entries[0].axle!.getMotorTorque(1 / STEP))).toBeLessThanOrEqual(1.500001);
    const defaultWorld = new World();
    const defaults = createEntries(defaultWorld, bodies({ parts: [{ ...drive, driveTorque: undefined }], links: [] }));
    expect(defaults[0].axle?.getMaxMotorTorque()).toBe(240);
    const design = { parts: [drive], links: [] };
    const live = bodies(design);
    for (let tick = 0; tick < 120; tick++) step(live, []);
    expect(replayRun(design, -1, 120)).toEqual(live);
  });
});
