import { describe, expect, it } from 'vitest';
import { World } from 'planck';
import { bodies, PARTS, type Kind } from './machine.ts';
import { mechanismContract } from './machine-catalog-contract.ts';
import { createEntries } from './machine-physics-bodies.ts';
import { validInstanceParameter } from './machine-instance-parameters.ts';

describe('W02 catalog metadata contract', () => {
  it('describes the initial static body of an unreleased gravity latch', () => {
    expect(mechanismContract('releaseLatch').bodyType).toBe('static');
  });

  it('matches actual solver bodies and fixtures for every published kind', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const contract = mechanismContract(kind);
      const world = new World();
      const live = bodies({ parts: [{ id: 'part', kind, x: 400, y: 300, a: 0 }], links: [] });
      const [entry] = createEntries(world, live);
      const fixture = entry.body.getFixtureList()!;
      expect(contract.kind).toBe(kind);
      expect(contract.displayName.length).toBeGreaterThan(0);
      expect(contract.localizationKey).toBe('kinetic.part.' + kind);
      expect({ kind, bodyType: entry.body.getType() }).toEqual({ kind, bodyType: contract.bodyType });
      expect(fixture.getType()).toBe(contract.geometry.shape === 'circle' ? 'circle' : 'polygon');
      expect(fixture.isSensor()).toBe(contract.sensor);
      expect(fixture.getDensity()).toBe(contract.material.density);
      expect(fixture.getFriction()).toBe(contract.material.friction);
      expect(fixture.getRestitution()).toBe(contract.material.restitution);
      expect(new Set(contract.ports.map((port) => port.id)).size).toBe(contract.ports.length);
      expect(contract.parameters.every((p) => validInstanceParameter(p, p.defaultValue))).toBe(true);
      expect(contract.render).toEqual({ icon: kind, model: kind });
    }
  });
});
