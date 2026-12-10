import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import type { RunnerProfile } from './machine-runner-profile.ts';
import { hasSignal, setRemoteSignal } from './machine-signal-graph.ts';
import { runnerAirUpdater } from './machine-runner-air.ts';
import { treadmillUpdater } from './machine-runner-treadmill.ts';

type Update = () => void;

// A hard enough push from a loose body restarts the mouse motor's charge.
function bump(world: World, entry: Entry, profile: Extract<RunnerProfile, { mode: 'bump' }>): Update {
  let remaining = 0;
  world.on('post-solve', (contact, impulse) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    if (a !== entry.body && b !== entry.body) return;
    const other = a === entry.body ? b : a;
    if (!other.isDynamic() || other.getJointList()) return;
    const total = impulse.normalImpulses.reduce((sum, value) => sum + value, 0);
    if (total >= profile.impulse) remaining = profile.charge;
  });
  return () => {
    const on = remaining > 0;
    if (on) remaining--;
    if (entry.axle && entry.axle.isMotorEnabled() !== on) {
      entry.axle.enableMotor(on);
      entry.body.setAwake(true);
    }
  };
}

function crank(entry: Entry, items: Body[]): Update {
  return () => {
    const on = hasSignal(items, entry.model.id);
    if (!entry.axle || entry.axle.isMotorEnabled() === on) return;
    entry.axle.enableMotor(on);
    entry.body.setAwake(true);
  };
}

// The coil reports HIGH above the threshold and brakes the shaft in proportion to its speed.
function generator(entry: Entry, items: Body[], profile: Extract<RunnerProfile, { mode: 'generator' }>): Update {
  return () => {
    const speed = entry.body.getAngularVelocity();
    setRemoteSignal(items, entry.model.id, Math.abs(speed) >= profile.threshold);
    if (profile.load && speed) entry.body.applyTorque(-profile.load * speed, false);
  };
}

export function runnerUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const updates = entries.flatMap((entry): Update[] => {
    const profile = PARTS[entry.model.kind].runner;
    if (profile?.mode === 'bump') return [bump(world, entry, profile)];
    if (profile?.mode === 'crank') return [crank(entry, items)];
    if (profile?.mode === 'generator') return [generator(entry, items, profile)];
    return [];
  });
  updates.push(runnerAirUpdater(world, entries, items), treadmillUpdater(entries));
  return () => {
    for (const update of updates) update();
  };
}
