import { PARTS, type Body } from './machine.ts';
import { PPM } from './machine-physics-scale.ts';
import type { ApplianceProfile } from './machine-appliance-profile.ts';
import { isPowered } from './machine-signals.ts';
import { lampCord } from './machine-appliance-lamp.ts';
import type { Realm, Thing, Vec } from './machine-realm.ts';
import { toastId } from './machine-shot-id.ts';

type Update = () => void;
type Mode<M> = Extract<ApplianceProfile, { mode: M }>;
const COOLDOWN = 20;
const scale = ({ x, y, z }: Vec, k: number): Vec => ({ x: x * k, y: y * k, z: z * k });
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;

// A loose body that arrives faster than `push` flips the rocker of the socket.
// The live part keeps the state, like a player's flip of a manual switch.
function socket<E extends Thing>(realm: Realm<E>, entry: E, profile: Mode<'socket'>): Update {
  let tick = 0;
  let last = -COOLDOWN;
  const presses = realm.onPress(entry, profile.push, () => {
    if (tick - last < COOLDOWN) return;
    entry.model.switchOn = !entry.model.switchOn;
    last = tick;
  });
  return () => {
    presses();
    tick++;
  };
}

// After `delay` powered ticks the toaster pops each loose body on its top, once per power-up.
// With nothing on top it pops the slice it holds, once per run.
function toaster<E extends Thing>(realm: Realm<E>, entries: readonly E[], entry: E, items: Body[]): Update {
  const { delay, impulse } = PARTS[entry.model.kind].appliance as Mode<'toaster'>;
  let powered = 0;
  let loaded = true;
  return () => {
    powered = isPowered(items, entry.model) ? powered + 1 : 0;
    if (powered !== delay) return;
    const up = realm.axis(entry, { x: 0, y: -1, z: 0 });
    const centre = realm.at(entry);
    const above = (other: E) => dot(realm.at(other), up) > dot(centre, up);
    const load = entries.filter(
      (other) => realm.loose(other) && !realm.jointed(other) && realm.leans(entry, other) && above(other),
    );
    for (const other of load) realm.impulse(other, scale(up, impulse * realm.mass(other)));
    if (load.length || !loaded) return;
    loaded = false;
    const gap = (PARTS[entry.model.kind].h + PARTS.toastSlice.h) / 2 + 1;
    realm.spawn(entry, toastId(entry.model.id), 'toastSlice', scale(up, gap), scale(up, impulse));
  };
}

// The vacuum pulls loose bodies in its cone to the nozzle tip and slows them there.
function vacuum<E extends Thing>(realm: Realm<E>, entries: readonly E[], entry: E, items: Body[]): Update {
  const profile = PARTS[entry.model.kind].appliance as Mode<'vacuum'>;
  const air = { kind: 'fan' as const, range: profile.range, strength: profile.strength, cone: profile.cone };
  const targets = entries.filter(realm.loose);
  const nozzle = PARTS[entry.model.kind].w / 2 / PPM;
  return () => {
    if (!isPowered(items, entry.model)) return;
    const ahead = realm.axis(entry, { x: 1, y: 0, z: 0 });
    const at = realm.at(entry);
    const origin = { x: at.x + ahead.x * nozzle, y: at.y + ahead.y * nozzle, z: at.z + ahead.z * nozzle };
    for (const target of targets) {
      if (realm.jointed(target)) continue;
      const v = realm.velocity(target);
      const pull = realm.flow(air, origin, ahead, target, -dot(v, ahead));
      if (!pull) continue;
      const drag = 2 * realm.mass(target);
      realm.force(target, { x: -pull.x - drag * v.x, y: -pull.y - drag * v.y, z: -pull.z - drag * v.z });
    }
  };
}

export function applianceUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]): Update {
  const updates = entries.flatMap((entry): Update[] => {
    const profile: ApplianceProfile | undefined = PARTS[entry.model.kind].appliance;
    if (profile?.mode === 'socket') return [socket(realm, entry, profile)];
    if (profile?.mode === 'toaster') return [toaster(realm, entries, entry, items)];
    if (profile?.mode === 'vacuum') return [vacuum(realm, entries, entry, items)];
    if (profile?.mode === 'lamp') return [lampCord(realm, entry, items, profile)];
    return [];
  });
  return () => {
    for (const update of updates) update();
  };
}
