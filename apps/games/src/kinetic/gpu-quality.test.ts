import { describe, expect, it } from 'vitest';
import { MeshStandardMaterial, Scene } from 'three';
import { PARTS, type Kind } from '../shared/machine.ts';
import { createBatch } from './gpu-batch-factory.ts';
import { createQualityGrid } from './gpu-grid.ts';
import { PartBatches } from './gpu-batches.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

function disposeBatch(batch: ReturnType<typeof createBatch>) {
  batch.mesh.removeFromParent();
  batch.detail?.removeFromParent();
  batch.mesh.geometry.dispose();
  (batch.mesh.material as MeshStandardMaterial).dispose();
  batch.mesh.dispose();
  batch.detail?.geometry.dispose();
  batch.detail?.dispose();
}

describe('GPU quality geometry and lifecycle', () => {
  it('reduces sphere and round-body vertices without dropping part details', () => {
    const metal = new MeshStandardMaterial();
    const round = (Object.keys(PARTS) as Kind[]).find(
      (kind) => PARTS[kind].round && !PARTS[kind].sphere && kind !== 'hamster' && kind !== 'switchedHamster',
    )!;
    for (const kind of ['ball', round] as Kind[]) {
      const scene = new Scene();
      const low = createBatch(scene, kind, metal, 'low');
      const high = createBatch(scene, kind, metal, 'high');
      expect(low.mesh.geometry.getAttribute('position').count).toBeLessThan(
        high.mesh.geometry.getAttribute('position').count,
      );
      expect(Boolean(low.detail)).toBe(Boolean(high.detail));
      disposeBatch(low);
      disposeBatch(high);
      expect(scene.children).toHaveLength(0);
    }
    metal.dispose();
  });

  it('keeps the grid visible while reducing low-tier line geometry', () => {
    const low = createQualityGrid('low');
    const high = createQualityGrid('high');
    expect(low.geometry.getAttribute('position').count).toBeLessThan(high.geometry.getAttribute('position').count);
    expect(low.position.z).toBe(high.position.z);
    low.dispose();
    high.dispose();
  });

  it('removes disposed instanced nodes across repeated quality rebuilds', () => {
    const scene = new Scene();
    for (const tier of ['low', 'medium', 'high'] as const) {
      const batches = new PartBatches(scene, tier);
      batches.update([part('quality-ball', 'ball', 40, 60, 0)]);
      expect(scene.children.length).toBeGreaterThan(0);
      batches.dispose();
      expect(scene.children).toHaveLength(0);
    }
  });
});
