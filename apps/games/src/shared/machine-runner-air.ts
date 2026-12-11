import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { fieldTargets } from './machine-field-targets.ts';
import { airOn, blowFrom, fanBlows, jetAir } from './machine-air-flows.ts';

// A belt fan blows along the angle it was placed at, scaled by its shaft speed.
// A windmill takes torque from every blow that reaches its hub, up to its top speed.
export function runnerAirUpdater(world: World, entries: Entry[], items: Body[]) {
  const beltFans = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'fan');
  const windmills = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'windmill');
  if (!beltFans.length && !windmills.length) return () => {};
  const targets = fieldTargets(world, entries);
  const blowsNow = fanBlows(entries, items);
  return () => {
    const blows = blowsNow();
    for (const entry of beltFans) {
      const runner = PARTS[entry.model.kind].runner;
      if (runner?.mode !== 'fan') continue;
      const scale = Math.min(1, Math.abs(entry.body.getAngularVelocity()) / runner.full);
      if (scale < 0.02) continue;
      const blow = blowFrom(entry, jetAir(runner), scale);
      for (const target of targets(blow.origin, runner.range)) {
        if (target.body.getJointList()) continue;
        const force = airOn(blow, target);
        if (force) target.body.applyForceToCenter({ x: force.x * scale, y: force.y * scale }, true);
      }
    }
    for (const windmill of windmills) {
      const runner = PARTS[windmill.model.kind].runner;
      if (runner?.mode !== 'windmill') continue;
      let push = 0;
      for (const blow of blows) {
        const force = airOn(blow, windmill);
        if (force) push += Math.hypot(force.x, force.y) * blow.scale;
      }
      const speed = Math.abs(windmill.body.getAngularVelocity());
      const torque = runner.torque * push * Math.max(0, 1 - speed / runner.top);
      if (torque > 0) windmill.body.applyTorque(-torque, true);
    }
  };
}
