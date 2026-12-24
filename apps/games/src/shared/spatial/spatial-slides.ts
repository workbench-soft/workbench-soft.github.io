import { effectiveSlide } from '../machine-linear-settings.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { hasSignal } from '../machine-signal-graph.ts';
import { PARTS, type Body } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { drive } from './spatial-joints.ts';
import { rotate, subtract } from './spatial-pose.ts';

const SLACK = 0.005;

/** Travel of a slide from its start, in metres along its own rail. */
export function slidePosition({ body, slide }: SpatialEntry) {
  const rail = slide!.body1();
  const axis = rotate(rail.rotation(), { x: 1, y: 0, z: 0 });
  const d = subtract(body.translation(), rail.translation());
  return d.x * axis.x + d.y * axis.y + d.z * axis.z;
}

/** Cycling slides turn back at each stop. A spring glove follows its input. */
export function spatialSlides(entries: SpatialEntry[], items: Body[]) {
  const R = rapier();
  const slides = entries.flatMap((entry) => {
    const { slide, reciprocating, strike } = PARTS[entry.model.kind];
    if (!entry.slide || !slide || (!reciprocating && !strike)) return [];
    const { speed = 0, force = 0, travel } = effectiveSlide(entry.model, slide);
    return [{ entry, joint: entry.slide, speed: speed / PPM, force, end: travel / PPM, strike, out: true }];
  });
  return () => {
    for (const item of slides) {
      const { entry, joint, speed, force, end } = item;
      const at = slidePosition(entry);
      const out = item.strike ? hasSignal(items, entry.model.id) : item.out ? at < end - SLACK : at <= SLACK;
      item.out = out;
      drive(R, joint, out ? speed : -speed, force);
      entry.body.wakeUp();
    }
  };
}
