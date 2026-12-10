import type { World } from 'planck';
import type { Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { PIPE_BORE } from './machine-pipe-geometry.ts';
import { impactUpdater } from './machine-prop-impact.ts';

type Update = () => void;

// Air in a rush pipe pushes each loose body inside its channel along the arrow.
function flowUpdater(pipe: Entry, flow: number, loose: Entry[]): Update {
  const spec = shapedSpec(pipe.model);
  const halfLength = spec.w / 2 / PPM;
  const halfBore = PIPE_BORE / 2 / PPM;
  const sign = pipe.model.flip ? -1 : 1;
  return () => {
    const angle = pipe.body.getAngle();
    const axis = { x: Math.cos(angle) * sign, y: Math.sin(angle) * sign };
    const centre = pipe.body.getPosition();
    for (const { body } of loose) {
      const at = body.getPosition();
      const dx = at.x - centre.x;
      const dy = at.y - centre.y;
      const along = dx * Math.cos(angle) + dy * Math.sin(angle);
      const across = -dx * Math.sin(angle) + dy * Math.cos(angle);
      if (Math.abs(along) > halfLength || Math.abs(across) > halfBore) continue;
      const force = flow * body.getMass();
      body.applyForceToCenter({ x: axis.x * force, y: axis.y * force }, true);
    }
  };
}

/** G04 pipes, special balls, scatter bumpers and fragile targets, once a tick. */
export function propUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const loose = entries.filter(({ body }) => body.isDynamic() && !body.getJointList());
  const updates: Update[] = [];
  for (const entry of entries) {
    const { prop } = shapedSpec(entry.model);
    if (prop?.mode === 'ball' && prop.gravity !== undefined) entry.body.setGravityScale(prop.gravity);
    if (prop?.mode === 'pipe' && prop.flow) updates.push(flowUpdater(entry, prop.flow, loose));
  }
  updates.push(impactUpdater(world, entries, items));
  return () => {
    for (const update of updates) update();
  };
}
