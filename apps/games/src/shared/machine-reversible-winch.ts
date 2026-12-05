import type { Body } from 'planck';
import { STEP } from './machine.ts';
import type { PartSpec } from './machine-materials.ts';
import { PPM } from './machine-physics-bodies.ts';
import { cableTension } from './machine-winch-physics.ts';
import { winchMaximum } from './machine-winch-settings.ts';

type Winch = NonNullable<PartSpec['winch']>;
export type WinchDirection = -1 | 0 | 1;

// The signal is sampled after circuit evaluation at each fixed tick. A
// separate native RopeJoint enforces the maximum; the motor never pushes.
export function reversibleWinchUpdater(
  anchor: Body,
  load: Body,
  spec: Winch,
  initialLength: number,
  direction: () => WinchDirection,
) {
  const minimum = Math.min(initialLength, spec.minimum) / PPM;
  const maximum = winchMaximum(initialLength, spec) / PPM;
  let target = initialLength / PPM;
  return () => {
    const a = anchor.getWorldCenter();
    const b = load.getWorldCenter();
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    if (distance < 0.001) return;
    const x = (b.x - a.x) / distance;
    const y = (b.y - a.y) / distance;
    const velocity = load.getLinearVelocity();
    const radial = velocity.x * x + velocity.y * y;
    const tension = cableTension(distance - target, radial, spec.force);
    const sign = direction();
    // Payout remains possible under load. Reeling stalls at the force rating.
    if (sign > 0 || tension < spec.force)
      target = Math.max(minimum, Math.min(maximum, target + (sign * spec.speed * STEP) / PPM));
    const pull = cableTension(distance - target, radial, spec.force);
    if (pull > 0) load.applyForceToCenter({ x: -pull * x, y: -pull * y }, true);
  };
}
