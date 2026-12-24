import { Color, type Camera, type Scene } from 'three';
import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { DrawnParts } from './gpu-drawn-parts.ts';
import { Hamsters } from './gpu-hamster-batch.ts';
import { CAPACITY, createBatch, disposeBatch, type Batch } from './gpu-batch-factory.ts';
import { MaterialLibrary } from './gpu-materials.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { detailLevel } from './gpu-motion.ts';
import type { RenderTier } from './scene-quality.ts';
import { placeSpatial } from './gpu-spatial-pose.ts';
import { flushInstances, writeInstanceColor } from './gpu-instance-upload.ts';
import { placePlanar } from './gpu-planar-pose.ts';

/** Per-frame inputs: zoom for detail, played time for belts, parts a spatial pass draws see-through. */
export type FrameInput = { scale?: number; playedMs?: number; skip?: ReadonlySet<string> };
export type SpatialPass = { camera: Camera; skip?: ReadonlySet<string> };

export class PartBatches {
  private hamsters?: Hamsters;
  private drawn?: DrawnParts;
  private readonly batches = new Map<Kind, Batch>();
  private readonly tint = new Color();
  readonly materials = new MaterialLibrary();
  constructor(
    private readonly scene: Scene,
    private readonly tier: RenderTier = 'high',
  ) {}

  update(parts: Iterable<Part>, frame: FrameInput = {}) {
    const scale = frame.scale ?? 1;
    for (const batch of this.batches.values()) {
      batch.count = 0;
      batch.span = 0;
    }
    this.hamsters?.reset();
    for (const part of parts) {
      if (frame.skip?.has(part.id)) continue;
      if (part.path) {
        (this.drawn ??= new DrawnParts(this.scene, this.tier === 'high')).add(part);
        continue;
      }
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
      writeInstanceColor(batch.mesh, index, this.tint);
      const shaped = shapedSpec(part);
      batch.span = Math.max(batch.span, shaped.w, shaped.h);
      // A level may give a spatial part no turn, such as a ball, so depth alone marks it too.
      if (part.q || part.z !== undefined) {
        placeSpatial(batch, index, part, frame.playedMs ?? 0, shaped);
        continue;
      }
      placePlanar(batch, index, part, frame.playedMs ?? 0, shaped);
    }
    for (const [kind, batch] of this.batches) this.flush(batch, detailLevel(kind, scale, batch.span));
    this.hamsters?.flush();
    this.drawn?.flush();
  }

  private flush(batch: Batch, level: 'near' | 'far') {
    if (batch.count && batch.mesh.geometry !== batch.levels[level]) batch.mesh.geometry = batch.levels[level];
    for (const mesh of [batch.mesh, batch.detail, batch.mount]) {
      if (!mesh) continue;
      flushInstances(mesh, batch.count);
    }
  }

  /** Number of live instanced nodes, for budget tests and diagnostics. */
  get nodes() {
    let total = (this.hamsters?.nodes ?? 0) + (this.drawn?.size ?? 0);
    for (const batch of this.batches.values()) total += 1 + Number(!!batch.detail) + Number(!!batch.mount);
    return total;
  }

  dispose() {
    for (const batch of this.batches.values()) disposeBatch(batch);
    this.batches.clear();
    this.hamsters?.dispose();
    this.drawn?.dispose();
    this.materials.dispose();
  }
}
