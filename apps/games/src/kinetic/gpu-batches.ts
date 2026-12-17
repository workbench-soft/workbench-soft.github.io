import { Color, type Camera, type Scene } from 'three';
import { PARTS, type Kind, type Part } from '../shared/machine.ts';
import { Hamsters } from './gpu-hamster-batch.ts';
import { CAPACITY, createBatch, disposeBatch, type Batch } from './gpu-batch-factory.ts';
import { MaterialLibrary } from './gpu-materials.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { alongPart, beltShift, detailLevel } from './gpu-motion.ts';
import type { RenderTier } from './scene-quality.ts';
import { placeSpatial } from './gpu-spatial-pose.ts';
import { flushInstances, writeInstanceColor } from './gpu-instance-upload.ts';
import { placeInstance as place } from './gpu-instance-place.ts';

/** Per-frame inputs: zoom for detail, played time for belts, parts a spatial pass draws see-through. */
export type FrameInput = { scale?: number; playedMs?: number; skip?: ReadonlySet<string> };
export type SpatialPass = { camera: Camera; skip?: ReadonlySet<string> };

export class PartBatches {
  private hamsters?: Hamsters;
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
      if (part.q) {
        placeSpatial(batch, index, part, frame.playedMs ?? 0, shaped);
        continue;
      }
      const sx = shaped.w / spec.w;
      const sy = shaped.h / spec.h;
      place(batch.mesh, index, part.x, -part.y, spec.sphere ? 0 : -batch.depth / 2, -part.a, sx, sy);
      const shift = batch.family === 'conveyor' ? beltShift(part, frame.playedMs ?? 0) : 0;
      if (batch.detail) {
        const [x, y] = alongPart(part, shift);
        const turn = spec.mirror && part.flip ? -1 : 1;
        place(batch.detail, index, x, y, 2, -part.a, sx * turn, sy, turn);
      }
      if (batch.mount) {
        // A conveyor's bottom run returns against its top run; a lever's stand stays upright behind it.
        const belt = batch.family === 'conveyor';
        const [x, y] = alongPart(part, belt ? -shift : (spec.pivotOffset ?? 0));
        if (belt) place(batch.mount, index, x, y, 2, -part.a, sx, sy);
        else place(batch.mount, index, x, y, -batch.depth - 2.5, 0);
      }
    }
    for (const [kind, batch] of this.batches) this.flush(batch, detailLevel(kind, scale, batch.span));
    this.hamsters?.flush();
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
