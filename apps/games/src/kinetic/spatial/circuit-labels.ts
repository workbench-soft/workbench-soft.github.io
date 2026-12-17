import { Vector3, type Camera } from 'three';
import { PARTS, type Part } from '../../shared/machine.ts';
import { circuitLabel } from '../../shared/machine-circuit-label.ts';
import { paintCircuitLabel } from '../accelerated-labels.ts';
import type { EditorState } from '../state.ts';
import { circuitAnchor } from './circuit-label-anchor.ts';
import { pointerRay } from './ray.ts';
import { orientedBox, type Solid } from './solid.ts';
import { spatialTerrainSolids } from './terrain-cut.ts';

type View = Pick<EditorState, 'g' | 'width' | 'height' | 'level' | 'signals'>;
type Body = { id: string; box: ReturnType<typeof orientedBox> };

/** The actual camera ray also works for orthographic views, unlike a ray from the camera centre. */
function unobstructed(camera: Camera, view: View, point: { x: number; y: number }, id: string, bodies: Body[]) {
  const ray = pointerRay(camera, (point.x / view.width) * 2 - 1, 1 - (point.y / view.height) * 2);
  const hit = new Vector3();
  const target = bodies.find((body) => body.id === id);
  if (!target?.box.intersectRay(ray, hit)) return false;
  const distance = ray.origin.distanceTo(hit);
  return !bodies.some(
    (body) =>
      body.id !== id &&
      (body.box.containsPoint(ray.origin) ||
        (body.box.intersectRay(ray, hit) && ray.origin.distanceTo(hit) < distance - 0.5)),
  );
}

/** Paint screen-facing labels only on visible, readable circuit bodies, without extra frames. */
export function paintSpatialCircuitLabels(
  view: View,
  camera: Camera,
  parts: readonly Part[],
  solids: readonly Solid[],
  skip: ReadonlySet<string>,
  terrainCut?: ReadonlySet<string>,
) {
  let bodies: Body[] | undefined;
  for (const [i, part] of parts.entries()) {
    if (skip.has(part.id)) continue;
    const spec = PARTS[part.kind];
    const label = circuitLabel(spec.signal, spec.countTarget);
    if (!label) continue;
    const solid = solids[i]!;
    const point = circuitAnchor(camera, view, solid, label);
    if (!point) continue;
    bodies ??= [
      ...solids.filter((body) => !skip.has(body.id)),
      ...spatialTerrainSolids(view).filter((body) => !terrainCut?.has(body.id)),
    ].map((body) => ({ id: body.id, box: orientedBox(body) }));
    if (!unobstructed(camera, view, point, part.id, bodies)) continue;
    view.g.save();
    view.g.translate(point.x, point.y);
    paintCircuitLabel(view.g, label);
    view.g.restore();
  }
}
