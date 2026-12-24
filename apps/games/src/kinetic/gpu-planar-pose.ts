import type { PartSpec } from '../shared/machine-materials.ts';
import { PARTS, type Part } from '../shared/machine.ts';
import type { Batch } from './gpu-batch-factory.ts';
import { placeInstance as place } from './gpu-instance-place.ts';
import { alongPart, beltShift } from './gpu-motion.ts';

/** Places a part of the 2D sheet: its body, then the slats, detail and stand that go with it. */
export function placePlanar(batch: Batch, index: number, part: Part, playedMs: number, shaped: PartSpec) {
  const spec: PartSpec = PARTS[part.kind];
  const sx = shaped.w / spec.w;
  const sy = shaped.h / spec.h;
  place(batch.mesh, index, part.x, -part.y, spec.sphere ? 0 : -batch.depth / 2, -part.a, sx, sy);
  const shift = batch.family === 'conveyor' ? beltShift(part, playedMs) : 0;
  if (batch.detail) {
    const [x, y] = alongPart(part, shift);
    const turn = spec.mirror && part.flip ? -1 : 1;
    place(batch.detail, index, x, y, 2, -part.a, sx * turn, sy, turn);
  }
  if (!batch.mount) return;
  // A conveyor's bottom run returns against its top run; a lever's stand stays upright behind it.
  const belt = batch.family === 'conveyor';
  const [x, y] = alongPart(part, belt ? -shift : (spec.pivotOffset ?? 0));
  if (belt) place(batch.mount, index, x, y, 2, -part.a, sx, sy);
  else place(batch.mount, index, x, y, -batch.depth - 2.5, 0);
}
