import type { World } from '@dimforge/rapier3d-deterministic-compat';
import type { LauncherProfile } from '../machine-launcher-profile.ts';
import { markState } from '../machine-part-state.ts';
import { PPM } from '../machine-physics-scale.ts';
import type { Realm, Vec } from '../machine-realm.ts';
import { shotId, toastId } from '../machine-shot-id.ts';
import { spawnedKind } from '../machine-spawned.ts';
import { PARTS, type Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { bodyDesc, type SpatialEntry } from './spatial-body.ts';
import { add } from './spatial-pose.ts';
import { spatialColliders } from './spatial-shape.ts';

/** A shot waits above the workshop, out of the reach of every field. */
const AWAY = -20_000;
const launcherOf = ({ model }: SpatialEntry): LauncherProfile | undefined => PARTS[model.kind].launcher;
const spawnedBy = ({ id, kind }: Body) =>
  [shotId(id), toastId(id)].flatMap((spawned) => {
    const what = spawnedKind(spawned, () => kind);
    return what ? [{ id: spawned, kind: what }] : [];
  });

/** The shot of each launcher and the slice of each toaster, switched off until thrown, so every rule knows the body. */
export function loadShots(R: RapierApi, world: World, entries: SpatialEntry[], colliders: Map<number, Body>) {
  return entries
    .flatMap(({ model: parent }) => spawnedBy(parent))
    .map(({ id, kind }): SpatialEntry => {
      const model: Body = { id, kind, x: 0, y: AWAY, z: 0, a: 0, vx: 0, vy: 0, spin: 0 };
      const spec = PARTS[model.kind];
      const body = world.createRigidBody(bodyDesc(R, model, spec));
      for (const desc of spatialColliders(R, model.kind, spec))
        colliders.set(world.createCollider(desc, body).handle, model);
      body.setEnabled(false);
      return { model, body };
    });
}

/** Switches a waiting body on, `offset` metres from the centre of its parent, and adds it to the live parts. */
export function throwSpawned(
  entries: readonly SpatialEntry[],
  items: Body[],
  parent: SpatialEntry,
  id: string,
  offset: Vec,
  velocity: Vec,
) {
  const { model, body } = entries.find((entry) => entry.model.id === id)!;
  body.setEnabled(true);
  body.setTranslation(add(parent.body.translation(), offset), true);
  body.setLinvel(velocity, true);
  items.push(model);
  return body;
}

/** G02 in depth: the shot leaves the muzzle along the barrel and joins the live parts; the launcher kicks back. */
export function fireSpatialShot(realm: Realm<SpatialEntry>, entries: readonly SpatialEntry[], items: Body[]) {
  return (launcher: SpatialEntry) => {
    const { model } = launcher;
    const profile = launcherOf(launcher)!;
    const lift = ((model.launchAngle ?? profile.angle) * Math.PI) / 180;
    const aim = realm.axis(launcher, { x: Math.cos(lift), y: -Math.sin(lift), z: 0 });
    const along = (k: number) => ({ x: aim.x * k, y: aim.y * k, z: aim.z * k });
    const out = along((PARTS[model.kind].w / 2 + PARTS[profile.shot].w / 2 + 2) / PPM);
    const id = shotId(model.id);
    throwSpawned(entries, items, launcher, id, out, along((model.launchSpeed ?? profile.speed) / PPM));
    if (profile.recoil > 0 && realm.loose(launcher)) realm.impulse(launcher, along(-profile.recoil));
    markState(items, id, 'launched');
  };
}
