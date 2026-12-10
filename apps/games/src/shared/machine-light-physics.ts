import type { World } from 'planck';
import { PARTS, type Body, type Part } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { isPowered } from './machine-signals.ts';
import { setRemoteSignal } from './machine-signal-graph.ts';
import { clearState, markState } from './machine-part-state.ts';
import { flammable } from './machine-fire-profile.ts';
import { ignite } from './machine-fire-state.ts';
import type { LightProfile } from './machine-light-profile.ts';
import { traceLight } from './machine-light-trace.ts';

type Update = () => void;

// A loose body that arrives faster than `push` presses the torch button. It stays on.
function torchButton(world: World, entry: Entry, push: number) {
  world.on('begin-contact', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    if (a !== entry.body && b !== entry.body) return;
    const other = a === entry.body ? b : a;
    const v = other.getLinearVelocity();
    if (other.isDynamic() && Math.hypot(v.x, v.y) >= push) entry.model.switchOn = true;
  });
}

const pose = (entry: Entry): Part => {
  const p = entry.body.getPosition();
  return { ...entry.model, x: p.x * PPM, y: p.y * PPM, a: entry.body.getAngle() };
};

/** Whether a light source shines this tick: a laser on power, a torch once pressed, the sun always. */
export function sourceLit(items: Body[], part: Body, profile: LightProfile): boolean {
  if (profile.mode === 'sun') return true;
  if (profile.mode === 'torch') return !!part.switchOn;
  return isPowered(items, part);
}

// G10: rays every tick. Receivers drive their remote signal; a lens focus lights fire parts.
export function lightUpdater(world: World, entries: Entry[], items: Body[]): Update {
  const light = entries.filter(({ model }) => PARTS[model.kind].light);
  if (!light.length) return () => {};
  for (const entry of light) {
    const profile = PARTS[entry.model.kind].light;
    if (profile?.mode === 'torch') torchButton(world, entry, profile.push);
  }
  const receivers = light.filter(({ model }) => PARTS[model.kind].light?.mode === 'sensor');
  const lenses = light.flatMap(({ model }) => {
    const profile = PARTS[model.kind].light;
    return profile?.mode === 'lens' ? [profile.burnTicks] : [];
  });
  const burnTicks = lenses.length ? Math.min(...lenses) : Infinity;
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const heat = new Map<string, number>();
  let tick = 0;
  return () => {
    tick++;
    const trace = traceLight(entries.map(pose), (part, profile) =>
      sourceLit(items, (byId.get(part.id) as Entry).model, profile),
    );
    for (const { model } of receivers) {
      const lit = trace.hits.has(model.id);
      setRemoteSignal(items, model.id, lit);
      if (lit) markState(items, model.id, 'on');
      else clearState(items, model.id, 'on');
    }
    for (const [id, hit] of trace.hits) {
      const entry = byId.get(id) as Entry;
      if (!hit.focused || !flammable(PARTS[entry.model.kind].fire)) continue;
      const ticks = (heat.get(id) ?? 0) + 1;
      heat.set(id, ticks);
      if (ticks >= burnTicks && ignite(items, id, tick)) entry.body.setAwake(true);
    }
  };
}
