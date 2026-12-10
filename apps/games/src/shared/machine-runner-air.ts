import type { Vec2Value, World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { fieldTargets } from './machine-field-targets.ts';
import { isPowered } from './machine-signals.ts';

type Air = NonNullable<ReturnType<typeof fieldProfile>>;
type Blow = { origin: Vec2Value; ux: number; uy: number; profile: Air; scale: number };

// A belt fan blows along the angle it was placed at, scaled by its shaft speed.
// A windmill takes torque from every blow that reaches its hub, up to its top speed.
export function runnerAirUpdater(world: World, entries: Entry[], items: Body[]) {
  const fans = entries.filter(({ model }) => PARTS[model.kind].field === 'fan');
  const beltFans = entries.flatMap((entry) => {
    const runner = PARTS[entry.model.kind].runner;
    if (runner?.mode !== 'fan') return [];
    const profile: Air = { kind: 'fan', range: runner.range, strength: runner.strength, cone: runner.cone };
    return [{ entry, runner, profile, ux: Math.cos(entry.model.a), uy: Math.sin(entry.model.a) }];
  });
  const windmills = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'windmill');
  if (!beltFans.length && !windmills.length) return () => {};
  const targets = fieldTargets(world, entries);
  return () => {
    const blows: Blow[] = [];
    for (const { model, body } of fans) {
      const profile = fieldProfile(model.kind);
      if (!profile || !isPowered(items, model)) continue;
      blows.push({ origin: body.getPosition(), ux: Math.cos(model.a), uy: Math.sin(model.a), profile, scale: 1 });
    }
    for (const { entry, runner, profile, ux, uy } of beltFans) {
      const scale = Math.min(1, Math.abs(entry.body.getAngularVelocity()) / runner.full);
      if (scale < 0.02) continue;
      const blow = { origin: entry.body.getPosition(), ux, uy, profile, scale };
      blows.push(blow);
      for (const target of targets(blow.origin, profile.range)) {
        if (target.body.getJointList()) continue;
        const force = airAt(blow, target);
        if (force) target.body.applyForceToCenter({ x: force.x * scale, y: force.y * scale }, true);
      }
    }
    for (const windmill of windmills) {
      const runner = PARTS[windmill.model.kind].runner;
      if (runner?.mode !== 'windmill') continue;
      let push = 0;
      for (const blow of blows) {
        const force = airAt(blow, windmill);
        if (force) push += Math.hypot(force.x, force.y) * blow.scale;
      }
      const speed = Math.abs(windmill.body.getAngularVelocity());
      const torque = runner.torque * push * Math.max(0, 1 - speed / runner.top);
      if (torque > 0) windmill.body.applyTorque(-torque, true);
    }
  };
}

function airAt(blow: Blow, target: Entry) {
  const point = target.body.getPosition();
  const velocity = target.body.getLinearVelocity();
  return fieldForce(
    blow.profile,
    target.model.kind,
    point.x - blow.origin.x,
    point.y - blow.origin.y,
    blow.ux,
    blow.uy,
    {
      mass: target.body.getMass(),
      speed: velocity.x * blow.ux + velocity.y * blow.uy,
    },
  );
}
