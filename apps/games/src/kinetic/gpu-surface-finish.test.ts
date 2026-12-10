import { describe, expect, it } from 'vitest';
import { MeshStandardMaterial, Scene } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { createBatch } from './gpu-batch-factory.ts';
import { PartBatches } from './gpu-batches.ts';
import { surfaceFinish } from './gpu-surface-finish.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

const referenceKinds = [
  'ball',
  'steel',
  'crate',
  'timber',
  'rubber',
  'post',
  'marble',
  'ice',
  'cork',
  'block',
] as const satisfies readonly Kind[];

describe('workshop surface identity', () => {
  it('distinguishes polished metal, matte wood, rubber, glass and foam', () => {
    expect(surfaceFinish('ball').metalness).toBeGreaterThan(surfaceFinish('crate').metalness);
    expect(surfaceFinish('steel')).toEqual(surfaceFinish('ball'));
    expect(surfaceFinish('crate')).toEqual(surfaceFinish('timber'));
    expect(surfaceFinish('rubber')).toEqual(surfaceFinish('post'));
    expect(surfaceFinish('marble')).toEqual(surfaceFinish('ice'));
    expect(surfaceFinish('cork')).toEqual(surfaceFinish('block'));
    expect(surfaceFinish('marble').roughness).toBeLessThan(surfaceFinish('steel').roughness);
    expect(surfaceFinish('rubber').roughness).toBeLessThan(surfaceFinish('crate').roughness);
    expect(surfaceFinish('crate').roughness).toBeLessThan(surfaceFinish('block').roughness);
    expect(surfaceFinish('ramp')).toEqual({ metalness: 0.32, roughness: 0.42 });
  });

  it.each(['low', 'medium', 'high'] as const)('uses the same opaque finishes in %s quality', (tier) => {
    const scene = new Scene();
    const detail = new MeshStandardMaterial();
    for (const kind of referenceKinds) {
      const batch = createBatch(scene, kind, detail, tier);
      const material = batch.mesh.material as MeshStandardMaterial;
      expect(material.metalness).toBe(surfaceFinish(kind).metalness);
      expect(material.roughness).toBe(surfaceFinish(kind).roughness);
      expect(material.transparent).toBe(false);
      expect(material.color.getHex()).toBe(0xffffff);
      batch.mesh.removeFromParent();
      batch.mesh.geometry.dispose();
      material.dispose();
      batch.mesh.dispose();
      batch.detail?.removeFromParent();
      batch.detail?.geometry.dispose();
      batch.detail?.dispose();
    }
    detail.dispose();
    expect(scene.children).toHaveLength(0);
  });

  it('keeps the crate detail inside the silhouette and disposes both instanced meshes', () => {
    for (const tier of ['low', 'high'] as const) {
      const scene = new Scene();
      const batches = new PartBatches(scene, tier);
      batches.update([part('crate-a', 'crate', 40, 60, 0), part('crate-b', 'crate', 90, 60, 0)]);
      expect(scene.children).toHaveLength(2);
      const material = new MeshStandardMaterial();
      const batch = createBatch(new Scene(), 'crate', material, tier);
      const geometry = batch.detail!.geometry;
      geometry.computeBoundingBox();
      const bounds = geometry.boundingBox!;
      expect(geometry.getAttribute('position').count).toBeGreaterThan(24);
      expect(bounds.min.x).toBeGreaterThanOrEqual(-PARTS.crate.w / 2);
      expect(bounds.max.x).toBeLessThanOrEqual(PARTS.crate.w / 2);
      expect(bounds.min.y).toBeGreaterThanOrEqual(-PARTS.crate.h / 2);
      expect(bounds.max.y).toBeLessThanOrEqual(PARTS.crate.h / 2);
      geometry.dispose();
      batch.detail!.dispose();
      batch.mesh.geometry.dispose();
      (batch.mesh.material as MeshStandardMaterial).dispose();
      batch.mesh.dispose();
      material.dispose();
      batches.dispose();
      expect(scene.children).toHaveLength(0);
    }
  });
});
