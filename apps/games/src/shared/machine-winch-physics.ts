import type { Body } from 'planck';
import { STEP } from './machine.ts';
import type { PartSpec } from './machine-materials.ts';
import { PPM } from './machine-physics-bodies.ts';

type Winch = NonNullable<PartSpec['winch']>;

// A compliant motor cable pulls only while stretched, with a bounded force.
// The independent native RopeJoint retains the original hard maximum length.
export function cableTension(extension: number, radialSpeed: number, force: number) {
  if (extension <= 0) return 0;
  return Math.max(0, Math.min(force, 100 * extension + 12 * radialSpeed));
}

export function winchUpdater(anchor: Body, load: Body, spec: Winch, initialLength: number) {
  const minimum = Math.min(initialLength, spec.minimum) / PPM;
  let target = initialLength / PPM;
  return () => {
    const a = anchor.getWorldCenter();
    const b = load.getWorldCenter();
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.001) return;
    const x = dx / distance;
    const y = dy / distance;
    const velocity = load.getLinearVelocity();
    const radial = velocity.x * x + velocity.y * y;
    const tension = cableTension(distance - target, radial, spec.force);
    // Stall the spool at its rated load rather than accumulating unlimited stretch.
    if (tension < spec.force) target = Math.max(minimum, target - (spec.speed * STEP) / PPM);
    const pull = cableTension(distance - target, radial, spec.force);
    if (pull > 0) load.applyForceToCenter({ x: -pull * x, y: -pull * y }, true);
  };
}
