import type { World } from '@dimforge/rapier3d-deterministic-compat';
import type { LauncherProfile } from '../machine-launcher-profile.ts';
import { markState } from '../machine-part-state.ts';
import { PPM } from '../machine-physics-scale.ts';
import type { Realm } from '../machine-realm.ts';
import { shotId } from '../machine-shot-id.ts';
import { PARTS, type Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { bodyDesc, type SpatialEntry } from './spatial-body.ts';
import { spatialColliders } from './spatial-shape.ts';

/** A shot waits above the workshop, out of the reach of every field. */
const AWAY = -20_000;
const launcherOf = ({ model }: SpatialEntry): LauncherProfile | undefined => PARTS[model.kind].launcher;

/** The projectile of each launcher, switched off until it fires, so every other rule already knows the body. */
export function loadShots(R: RapierApi, world: World, entries: SpatialEntry[], colliders: Map<number, Body>) {
  return entries.flatMap((entry): SpatialEntry[] => {
    const profile = launcherOf(entry);
    if (!profile) return [];
    const id = shotId(entry.model.id);
    const model: Body = { id, kind: profile.shot, x: 0, y: AWAY, z: 0, a: 0, vx: 0, vy: 0, spin: 0 };
    const spec = PARTS[model.kind];
    const body = world.createRigidBody(bodyDesc(R, model, spec));
    for (const desc of spatialColliders(R, model.kind, spec))
      colliders.set(world.createCollider(desc, body).handle, model);
    body.setEnabled(false);
    return [{ model, body }];
  });
}

/** G02 in depth: the shot leaves the muzzle along the barrel and joins the live parts; the launcher kicks back. */
export function fireSpatialShot(realm: Realm<SpatialEntry>, entries: readonly SpatialEntry[], items: Body[]) {
  return (launcher: SpatialEntry) => {
    const { model } = launcher;
    const profile = launcherOf(launcher)!;
    const shot = entries.find((entry) => entry.model.id === shotId(model.id))!;
    const lift = ((model.launchAngle ?? profile.angle) * Math.PI) / 180;
    const aim = realm.axis(launcher, { x: Math.cos(lift), y: -Math.sin(lift), z: 0 });
    const along = (k: number) => ({ x: aim.x * k, y: aim.y * k, z: aim.z * k });
    const from = realm.at(launcher);
    const out = along((PARTS[model.kind].w / 2 + PARTS[profile.shot].w / 2 + 2) / PPM);
    shot.body.setEnabled(true);
    shot.body.setTranslation({ x: from.x + out.x, y: from.y + out.y, z: from.z + out.z }, true);
    shot.body.setLinvel(along((model.launchSpeed ?? profile.speed) / PPM), true);
    items.push(shot.model);
    if (profile.recoil > 0 && realm.loose(launcher)) realm.impulse(launcher, along(-profile.recoil));
    markState(items, shot.model.id, 'launched');
  };
}
