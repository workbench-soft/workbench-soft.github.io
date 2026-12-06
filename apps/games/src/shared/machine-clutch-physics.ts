import { GearJoint, type World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { registerTransmissionGraph } from './machine-transmission-evidence.ts';

export type SwitchedTransmission = {
  link: Link;
  active: () => boolean;
  update: (items: Body[]) => boolean;
};

export function clutchLink(world: World, a: Entry, b: Entry, link: Link, ratio: number): SwitchedTransmission {
  let joint: GearJoint | undefined;
  const controllers = [a, b].filter(({ model }) => PARTS[model.kind].clutch);
  return {
    link,
    active: () => !!joint,
    update(items: Body[]) {
      const on = controllers.every(({ model }) => hasSignal(items, model.id));
      if (on === !!joint) return false;
      if (on) {
        // Re-engage at the current shaft angles, not the angles of a previous engagement.
        const coupling = new GearJoint({ collideConnected: false }, a.body, b.body, a.axle!, b.axle!, ratio);
        joint = world.createJoint(coupling) ?? undefined;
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

export function clutchUpdater(items: Body[], fixed: Link[], switched: SwitchedTransmission[]) {
  return () => {
    let changed = false;
    for (const edge of switched) if (edge.update(items)) changed = true;
    if (changed) {
      const engaged = switched.filter((edge) => edge.active()).map((edge) => edge.link);
      registerTransmissionGraph(items, [...fixed, ...engaged]);
    }
  };
}
