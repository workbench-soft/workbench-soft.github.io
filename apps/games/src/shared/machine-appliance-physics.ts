import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import { isPowered } from './machine-signals.ts';
import { fieldForce } from './machine-field-force.ts';
import { fieldTargets } from './machine-field-targets.ts';
import { lampCord } from './machine-appliance-lamp.ts';

type Update = () => void;
type Mode<M> = Extract<ApplianceProfile, { mode: M }>;
const COOLDOWN = 20;

// A loose body that arrives faster than `push` flips the rocker of the socket.
// The live part keeps the state, like a player's flip of a manual switch.
function socket(world: World, entry: Entry, profile: Mode<'socket'>): Update {
  let tick = 0;
  let last = -COOLDOWN;
  world.on('begin-contact', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    if (a !== entry.body && b !== entry.body) return;
    const other = a === entry.body ? b : a;
    if (!other.isDynamic() || tick - last < COOLDOWN) return;
    const v = other.getLinearVelocity();
    if (Math.hypot(v.x, v.y) < profile.push) return;
    entry.model.switchOn = !entry.model.switchOn;
    last = tick;
  });
  return () => void tick++;
}

// After `delay` powered ticks the toaster pops each loose body on its top, once per power-up.
function toaster(entry: Entry, items: Body[], profile: Mode<'toaster'>): Update {
  let powered = 0;
  return () => {
    powered = isPowered(items, entry.model) ? powered + 1 : 0;
    if (powered !== profile.delay) return;
    const ux = Math.sin(entry.model.a);
    const uy = -Math.cos(entry.model.a);
    const centre = entry.body.getPosition();
    for (let edge = entry.body.getContactList(); edge; edge = edge.next ?? null) {
      const other = edge.other;
      if (!other || !edge.contact.isTouching() || !other.isDynamic() || other.getJointList()) continue;
      const p = other.getPosition();
      if ((p.x - centre.x) * ux + (p.y - centre.y) * uy <= 0) continue;
      const m = other.getMass();
      other.applyLinearImpulse({ x: ux * profile.impulse * m, y: uy * profile.impulse * m }, p, true);
    }
  };
}

// The vacuum pulls loose bodies in its cone to the nozzle tip and slows them there.
function vacuum(world: World, entries: Entry[], entry: Entry, items: Body[], profile: Mode<'vacuum'>) {
  const air = { kind: 'fan' as const, range: profile.range, strength: profile.strength, cone: profile.cone };
  const targets = fieldTargets(world, entries);
  const ux = Math.cos(entry.model.a);
  const uy = Math.sin(entry.model.a);
  return () => {
    if (!isPowered(items, entry.model)) return;
    const centre = entry.body.getPosition();
    const reach = PARTS[entry.model.kind].w / 2 / PPM;
    const origin = { x: centre.x + ux * reach, y: centre.y + uy * reach };
    for (const target of targets(origin, profile.range)) {
      if (target.body.getJointList()) continue;
      const p = target.body.getPosition();
      const v = target.body.getLinearVelocity();
      const speed = -(v.x * ux + v.y * uy);
      const force = fieldForce(air, target.model.kind, p.x - origin.x, p.y - origin.y, ux, uy, {
        mass: target.body.getMass(),
        speed,
      });
      if (!force) continue;
      const drag = 2 * target.body.getMass();
      target.body.applyForceToCenter({ x: -force.x - drag * v.x, y: -force.y - drag * v.y }, true);
    }
  };
}

export function applianceUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const updates = entries.flatMap((entry): Update[] => {
    const profile = PARTS[entry.model.kind].appliance;
    if (profile?.mode === 'socket') return [socket(world, entry, profile)];
    if (profile?.mode === 'toaster') return [toaster(entry, items, profile)];
    if (profile?.mode === 'vacuum') return [vacuum(world, entries, entry, items, profile)];
    if (profile?.mode === 'lamp') return [lampCord(entry, items, profile)];
    return [];
  });
  return () => {
    for (const update of updates) update();
  };
}
