import { Color, MeshStandardMaterial, Object3D, type Scene } from 'three';
import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { Hamsters } from './gpu-hamster-batch.ts';
import { CAPACITY, createBatch, type Batch } from './gpu-batch-factory.ts';
import type { RenderTier } from './scene-quality.ts';

export class PartBatches {
  private hamsters?: Hamsters;
  private readonly batches = new Map<Kind, Batch>();
  private readonly transform = new Object3D();
  private readonly tint = new Color();
  private readonly metal = new MeshStandardMaterial({ color: '#243b50', metalness: 0.3, roughness: 0.4 });
  constructor(
    private readonly scene: Scene,
    private readonly tier: RenderTier = 'high',
  ) {}

  update(parts: Iterable<Part>) {
    for (const batch of this.batches.values()) batch.count = 0;
    this.hamsters?.reset();
    for (const part of parts) {
      let batch = this.batches.get(part.kind);
      if (!batch) {
        batch = createBatch(this.scene, part.kind, this.metal, this.tier);
        this.batches.set(part.kind, batch);
      }
      if (batch.count >= CAPACITY) continue;
      if (part.kind === 'hamster' || part.kind === 'switchedHamster') {
        this.hamsters ??= new Hamsters(this.scene);
        this.hamsters.add(part);
      }
      const index = batch.count++;
      this.transform.position.set(part.x, -part.y, PARTS[part.kind].sphere ? 0 : -batch.depth / 2);
      this.transform.rotation.set(0, 0, -part.a);
      this.transform.updateMatrix();
      batch.mesh.setMatrixAt(index, this.transform.matrix);
      this.tint.set(part.id.startsWith('challenge-receiver') ? '#8df0ae' : PARTS[part.kind].color);
      batch.mesh.setColorAt(index, this.tint);
      if (batch.detail) {
        this.transform.position.z = 2;
        this.transform.updateMatrix();
        batch.detail.setMatrixAt(index, this.transform.matrix);
      }
    }
    for (const batch of this.batches.values()) {
      batch.mesh.count = batch.count;
      if (batch.count) batch.mesh.instanceMatrix.needsUpdate = true;
      if (batch.count && batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
      if (batch.detail) {
        batch.detail.count = batch.count;
        if (batch.count) batch.detail.instanceMatrix.needsUpdate = true;
      }
    }
    this.hamsters?.flush();
  }

  dispose() {
    for (const { mesh, detail } of this.batches.values()) {
      mesh.removeFromParent();
      detail?.removeFromParent();
      mesh.geometry.dispose();
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
      detail?.geometry.dispose();
      detail?.dispose();
    }
    this.hamsters?.dispose();
    this.metal.dispose();
  }
}
