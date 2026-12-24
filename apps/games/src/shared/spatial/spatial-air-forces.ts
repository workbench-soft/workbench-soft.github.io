import { balloonForce } from '../machine-balloon-profile.ts';
import { shapedSpec } from '../machine-part-shape.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { PIPE_BORE } from '../machine-pipe-geometry.ts';
import { worldConditionsOf } from '../machine-world-conditions.ts';
import { PARTS, STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { conjugate, rotate, subtract } from './spatial-pose.ts';

// Lift is vertical. Drag in the horizontal plane follows the planar formula along the drift.
function balloon({ model, body }: SpatialEntry, density: number) {
  const profile = PARTS[model.kind].buoyancy;
  if (!profile) return [];
  return [
    () => {
      const v = body.linvel();
      const drift = Math.hypot(v.x, v.z);
      const force = balloonForce(profile, drift, v.y);
      const side = drift > 0 ? (force.x * STEP * density) / drift : 0;
      body.applyImpulse({ x: side * v.x, y: force.y * STEP * density, z: side * v.z }, true);
    },
  ];
}

// Air in a rush pipe pushes each loose body inside its channel along the arrow.
function rushPipe({ model, body: pipe }: SpatialEntry, loose: SpatialEntry[]) {
  const { prop, w } = shapedSpec(model);
  if (prop?.mode !== 'pipe' || !prop.flow) return [];
  const push = prop.flow * STEP * (model.flip ? -1 : 1);
  const bore = PIPE_BORE / 2 / PPM;
  return [
    () => {
      const axis = rotate(pipe.rotation(), { x: push, y: 0, z: 0 });
      const inverse = conjugate(pipe.rotation());
      for (const { body } of loose) {
        const at = rotate(inverse, subtract(body.translation(), pipe.translation()));
        if (Math.abs(at.x) > w / 2 / PPM || Math.hypot(at.y, at.z) > bore) continue;
        const mass = body.mass();
        body.applyImpulse({ x: axis.x * mass, y: axis.y * mass, z: axis.z * mass }, true);
      }
    },
  ];
}

export function spatialAirForces(entries: SpatialEntry[], items: Body[]) {
  const loose = entries.filter(({ body, rotor, pivot, slide }) => body.isDynamic() && !rotor && !pivot && !slide);
  const density = worldConditionsOf(items).airDensity;
  const updates = entries.flatMap((entry) => [...balloon(entry, density), ...rushPipe(entry, loose)]);
  return () => {
    for (const update of updates) update();
  };
}
