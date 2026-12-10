import { describe, expect, it } from 'vitest';
import { Scene } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { structure, payload } from '../shared/machine-materials.ts';
import { familyOf, materialOf } from './gpu-model-family.ts';
import { bodyGeometry, hasFarLevel } from './gpu-model-geometry.ts';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const kinds = Object.keys(PARTS) as Kind[];
const vertices = (kind: Kind, tier: 'low' | 'high', level: 'near' | 'far') => {
  const geometry = bodyGeometry(kind, tier, level);
  const count = geometry.getAttribute('position').count;
  geometry.dispose();
  return count;
};

describe('Registry-driven 3D models', () => {
  it('gives every catalogue kind a model family, a material class and a bounded body', () => {
    expect(kinds.length).toBeGreaterThanOrEqual(200);
    const families = new Set(kinds.map((kind) => familyOf(kind)));
    expect(families.size).toBeGreaterThanOrEqual(15);
    const outside: string[] = [];
    for (const kind of kinds) {
      const spec = PARTS[kind];
      const geometry = bodyGeometry(kind, 'high');
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const tall = familyOf(kind) !== 'hamster' && box.max.y - box.min.y > spec.h + 0.5;
      if (box.max.x - box.min.x > spec.w + 0.5 || tall) outside.push(kind);
      if (geometry.getAttribute('position').count > 4000) outside.push(`${kind} vertices`);
      geometry.dispose();
    }
    expect(outside).toEqual([]);
  });

  it('chooses recognisable families and finishes for the reference parts', () => {
    expect(familyOf('gearLarge')).toBe('gear');
    expect(familyOf('pulleyLarge')).toBe('pulley');
    expect(familyOf('wheel')).toBe('wheel');
    expect(familyOf('conveyor')).toBe('conveyor');
    expect(familyOf('lever')).toBe('lever');
    expect(familyOf('crate')).toBe('crate');
    expect(familyOf('domino')).toBe('domino');
    expect(familyOf('andGate')).toBe('circuit');
    expect(familyOf('timber')).toBe('track');
    expect(materialOf('marble')).toBe('glass');
    expect(materialOf('ice')).toBe('glass');
    expect(materialOf('cork')).toBe('foam');
    expect(materialOf('steel')).toBe('metal');
    expect(materialOf('timber')).toBe('wood');
    expect(materialOf('rubber')).toBe('rubber');
    expect(materialOf('precisionJet')).toBe('plastic');
  });

  it('falls back to a bevelled model for an unknown future kind', () => {
    expect(familyOf('ball', { ...payload('Mystery widget', 40, 30, '#fff'), sphere: false })).toBe('block');
    expect(familyOf('beam', structure('Mystery rail', 200, 12, '#fff'))).toBe('track');
    expect(materialOf('beam', structure('Unnamed thing', 20, 20, '#fff'))).toBe('plastic');
  });

  it('keeps far silhouettes cheaper than near bodies and low cheaper than high', () => {
    const costlier = kinds
      .filter(hasFarLevel)
      .filter((kind) => vertices(kind, 'high', 'far') > vertices(kind, 'high', 'near'));
    expect(costlier).toEqual([]);
    expect(vertices('crate', 'low', 'near')).toBeLessThan(vertices('crate', 'high', 'near'));
    expect(vertices('pulleyLarge', 'low', 'near')).toBeLessThan(vertices('pulleyLarge', 'high', 'near'));
  });

  it('shares at most one material per finish across the whole catalogue', () => {
    const scene = new Scene();
    const batches = new PartBatches(scene, 'high');
    batches.update(kinds.map((kind, i) => part(`p${i}`, kind, (i % 20) * 60, Math.floor(i / 20) * 60, 0)));
    expect(batches.materials.size).toBeLessThanOrEqual(10);
    const materials = new Set(scene.children.map((node) => (node as { material?: unknown }).material));
    expect(materials.size).toBeLessThanOrEqual(13);
    batches.dispose();
    expect(scene.children).toHaveLength(0);
  });
});
