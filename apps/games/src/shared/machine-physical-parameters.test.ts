import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { PARTS, bodies } from './machine.ts';
import type { PartSpec } from './machine-materials.ts';
import { checkedMaterial, MATERIAL_DEFAULTS, physicalSpecError } from './machine-physical-parameters.ts';
import { createEntries } from './machine-physics-bodies.ts';

describe('W02 physical parameter contracts', () => {
  it('validates the entire catalog and retains previous fixture defaults', () => {
    for (const [kind, spec] of Object.entries(PARTS)) {
      expect(physicalSpecError(spec)).toBeUndefined();
      expect(checkedMaterial(kind, spec)).toEqual({
        density: spec.density ?? MATERIAL_DEFAULTS.density,
        friction: spec.friction ?? MATERIAL_DEFAULTS.friction,
        restitution: spec.restitution ?? MATERIAL_DEFAULTS.restitution,
      });
    }
  });

  const invalid: [Partial<PartSpec>, string][] = [
    [{ w: 0 }, 'w'],
    [{ h: Infinity }, 'h'],
    [{ density: 0 }, 'density'],
    [{ density: NaN }, 'density'],
    [{ friction: -1 }, 'friction'],
    [{ restitution: 1.01 }, 'restitution'],
    [{ motor: Infinity }, 'motor'],
    [{ drive: 31 }, 'drive'],
    [{ driveTorque: -1 }, 'driveTorque'],
    [{ driveTorque: Infinity }, 'driveTorque'],
    [{ driveTorque: 20 }, 'driveTorque motor'],
    [{ belt: -31 }, 'belt'],
    [{ pivotLimit: 0 }, 'pivotLimit'],
    [{ pivotOffset: 1000 }, 'pivotOffset'],
    [{ slide: { travel: -1 } }, 'slide.travel'],
    [{ slide: { travel: 100, speed: Infinity, force: 100 } }, 'slide.speed'],
    [{ slide: { travel: 100, speed: 10, force: -1 } }, 'slide.force'],
    [{ slide: { travel: 100, speed: 10 } }, 'slide motor pair'],
    [{ winch: { speed: 0, force: 45, minimum: 60 } }, 'winch.speed'],
    [{ winch: { speed: 100, force: Infinity, minimum: 60 } }, 'winch.force'],
    [{ winch: { speed: 100, force: 45, minimum: 0 } }, 'winch.minimum'],
    [{ winch: { speed: 100, force: 45, minimum: 60 } }, 'winch fixed anchor'],
    [{ spring: { frequency: 0, damping: 0.5 } }, 'spring.frequency'],
    [{ spring: { frequency: 3, damping: Infinity } }, 'spring.damping'],
    [{ spring: { frequency: 3, damping: 0.5 } }, 'spring fixed anchor'],
  ];

  it.each(invalid)('rejects invalid parameter %j', (patch, error) => {
    const spec = { ...PARTS.crate, ...patch };
    expect(physicalSpecError(spec)).toBe(error);
    expect(() => checkedMaterial('test', spec)).toThrow(error);
  });

  it('preserves real Planck fixture materials', () => {
    const design = {
      parts: [
        { id: 'ball', kind: 'ball' as const, x: 200, y: 100, a: 0 },
        { id: 'grip', kind: 'grip' as const, x: 300, y: 300, a: 0 },
      ],
      links: [],
    };
    for (const { model, body } of createEntries(new World(), bodies(design))) {
      const fixture = body.getFixtureList()!;
      const material = checkedMaterial(model.kind, PARTS[model.kind]);
      expect(fixture.getDensity()).toBe(material.density);
      expect(fixture.getFriction()).toBe(material.friction);
      expect(fixture.getRestitution()).toBe(material.restitution);
    }
  });
});
