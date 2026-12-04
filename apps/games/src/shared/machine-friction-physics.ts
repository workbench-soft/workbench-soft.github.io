import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import type { SwitchedTransmission } from './machine-clutch-physics.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { FrictionBeltJoint } from './machine-friction-joint.ts';

function shaftTorque(entry: Entry) {
  const profile = PARTS[entry.model.kind].clutchTorque;
  return profile === undefined ? Infinity : (entry.model.clutchTorque ?? profile);
}

export function frictionLink(world: World, a: Entry, b: Entry, link: Link, ratio: number): SwitchedTransmission {
  let joint: FrictionBeltJoint | undefined;
  const controllers = [a, b].filter(({ model }) => PARTS[model.kind].clutch);
  return {
    link,
    active: () => !!joint,
    update(items: Body[]) {
      const on = controllers.every(({ model }) => hasSignal(items, model.id));
      if (on === !!joint) return false;
      if (on) {
        const torque = Math.min(shaftTorque(a), shaftTorque(b) / Math.abs(ratio));
        joint =
          world.createJoint(new FrictionBeltJoint(a.body, b.body, ratio, torque, a.model.id, b.model.id)) ?? undefined;
      } else if (joint) {
        world.destroyJoint(joint);
        joint = undefined;
      }
      a.body.setAwake(true);
      b.body.setAwake(true);
      return true;
    },
  };
}
