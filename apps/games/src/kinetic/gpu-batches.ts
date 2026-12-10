import { Color, Object3D, type Camera, type InstancedMesh, type Scene } from 'three';
import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { Hamsters } from './gpu-hamster-batch.ts';
import { CAPACITY, createBatch, disposeBatch, type Batch } from './gpu-batch-factory.ts';
import { MaterialLibrary } from './gpu-materials.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { alongPart, beltShift, detailLevel } from './gpu-motion.ts';
import type { RenderTier } from './scene-quality.ts';
import { placeSpatial } from './gpu-spatial-pose.ts';

/** Per-frame inputs: zoom for detail, played time for belts, parts a spatial pass draws see-through. */
export type FrameInput = { scale?: number; playedMs?: number; skip?: ReadonlySet<string> };
export type SpatialPass = { camera: Camera; skip?: ReadonlySet<string> };

export class PartBatches {
  private hamsters?: Hamsters;
  private readonly batches = new Map<Kind, Batch>();
  private readonly transform = new Object3D();
  private readonly tint = new Color();
  readonly materials = new MaterialLibrary();
  constructor(
    private readonly scene: Scene,
    private readonly tier: RenderTier = 'high',
  ) {}

  // A negative sx with sz = -1 turns the shape 180° about its vertical axis: a mirror that keeps its relief in front.
  private place(m: InstancedMesh, i: number, x: number, y: number, z: number, angle: number, sx = 1, sy = 1, sz = 1) {
    this.transform.position.set(x, y, z);
    this.transform.rotation.set(0, 0, angle);
    this.transform.scale.set(sx, sy, sz);
    this.transform.updateMatrix();
    m.setMatrixAt(i, this.transform.matrix);
  }

  update(parts: Iterable<Part>, frame: FrameInput = {}) {
    const scale = frame.scale ?? 1;
    for (const batch of this.batches.values()) batch.count = 0;
    this.hamsters?.reset();
    for (const part of parts) {
      if (frame.skip?.has(part.id)) continue;
      let batch = this.batches.get(part.kind);
      if (!batch) {
        batch = createBatch(this.scene, part.kind, this.materials, this.tier);
        this.batches.set(part.kind, batch);
      }
      if (batch.count >= CAPACITY) continue;
      if (batch.family === 'hamster') {
        this.hamsters ??= new Hamsters(this.scene);
        this.hamsters.add(part);
      }
      const index = batch.count++;
      const spec = PARTS[part.kind];
      this.tint.set(part.id.startsWith('challenge-receiver') ? '#8df0ae' : spec.color);
      batch.mesh.setColorAt(index, this.tint);
      if (part.q) {
        placeSpatial(batch, index, part, frame.playedMs ?? 0);
        continue;
      }
      const shaped = shapedSpec(part);
      const sx = shaped.w / spec.w;
      const sy = shaped.h / spec.h;
      this.place(batch.mesh, index, part.x, -part.y, spec.sphere ? 0 : -batch.depth / 2, -part.a, sx, sy);
      if (batch.detail) {
        const [x, y] = alongPart(part, batch.family === 'conveyor' ? beltShift(part, frame.playedMs ?? 0) : 0);
        const turn = spec.mirror && part.flip ? -1 : 1;
        this.place(batch.detail, index, x, y, 2, -part.a, sx * turn, sy, turn);
      }
      if (batch.mount) {
        const [x, y] = alongPart(part, spec.pivotOffset ?? 0);
        this.place(batch.mount, index, x, y, -batch.depth - 2.5, 0);
      }
    }
    for (const [kind, batch] of this.batches) this.flush(batch, detailLevel(kind, scale));
    this.hamsters?.flush();
  }

  private flush(batch: Batch, level: 'near' | 'far') {
    if (batch.count && batch.mesh.geometry !== batch.levels[level]) batch.mesh.geometry = batch.levels[level];
    for (const mesh of [batch.mesh, batch.detail, batch.mount]) {
      if (!mesh) continue;
      mesh.count = batch.count;
      if (batch.count) mesh.instanceMatrix.needsUpdate = true;
    }
    if (batch.count && batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
  }

  /** Number of live instanced nodes, for budget tests and diagnostics. */
  get nodes() {
    let total = this.hamsters?.nodes ?? 0;
    for (const batch of this.batches.values()) total += 1 + Number(!!batch.detail) + Number(!!batch.mount);
    return total;
  }

  dispose() {
    for (const batch of this.batches.values()) disposeBatch(batch);
    this.batches.clear();
    this.hamsters?.dispose();
    this.materials.dispose();
  }
}
