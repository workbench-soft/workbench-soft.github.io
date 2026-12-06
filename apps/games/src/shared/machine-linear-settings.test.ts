import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, isPart, type Part } from './machine.ts';
import { createEntries, PPM } from './machine-physics-bodies.ts';
import { slideJoint } from './machine-linear-physics.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { applyEdit } from './machine-commands.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { partSignature } from './machine-part-settings.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';

const pusher: Part = {
  id: 'pusher',
  kind: 'linearPusher',
  x: 300,
  y: 300,
  a: 0,
  slideTravel: 80,
  slideSpeed: 40,
  slideForce: 60,
};

describe('W02 linear actuator settings', () => {
  it('validates supported settings, retains their signatures and protects missions', () => {
    expect(isPart(pusher)).toBe(true);
    expect(instanceParameters('linearPusher').map((p) => p.key)).toEqual(['slideTravel', 'slideSpeed', 'slideForce']);
    expect(isPart({ ...pusher, slideTravel: 301 })).toBe(false);
    expect(isPart({ ...pusher, slideSpeed: 0 })).toBe(false);
    expect(isPart({ ...pusher, slideForce: Infinity })).toBe(false);
    expect(isPart({ ...pusher, kind: 'rackRail' })).toBe(false);
    expect(isPart({ ...pusher, kind: 'slideCarriage' })).toBe(false);
    const design = { parts: [pusher], links: [] };
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(partSignature(pusher)).not.toEqual(partSignature({ ...pusher, slideSpeed: 50 }));
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part: pusher })).toBe(false);
    expect(mechanicalRunIssue(design, 0)).toContain('Custom linear settings');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  });

  it.each(['linearPusher', 'rigidLift'] as const)(
    'applies %s settings to its native joint with bounded travel',
    (kind) => {
      const configured = { ...pusher, kind };
      expect(isPart(configured)).toBe(true);
      const world = new World();
      const design = { parts: [configured], links: [] };
      const entries = createEntries(world, bodies(design));
      const joint = slideJoint(entries[0].body)!;
      expect(joint.getUpperLimit()).toBeCloseTo(80 / PPM);
      expect(joint.getMotorSpeed()).toBeCloseTo(40 / PPM);
      expect(joint.getMaxMotorForce()).toBe(60);
      const live = bodies(design);
      for (let tick = 0; tick < 240; tick++) step(live, []);
      expect(live[0].x).toBeCloseTo(380, 0);
      expect(replayRun(design, -1, 240)).toEqual(live);
    },
  );
});
