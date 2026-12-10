import { Vec2, type World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { createEntries, PPM, type Entry } from './machine-physics-bodies.ts';
import { markState } from './machine-part-state.ts';
import type { LauncherProfile } from './machine-launcher-profile.ts';

const SUFFIX = '-shot';
/** The run-only ID of a launcher's projectile, derived from its parent. */
export const shotId = (parent: string) => parent + SUFFIX;
export const isShotId = (id: string) => id.endsWith(SUFFIX);
export const shotParent = (id: string) => id.slice(0, -SUFFIX.length);

/** The aim of a launcher, in radians of world angle, from its inspector settings. */
export function launchAim(model: Body, profile: LauncherProfile, angle = model.a) {
  return angle - ((model.launchAngle ?? profile.angle) * Math.PI) / 180;
}

/**
 * Spawns the projectile at the muzzle in this tick, moving along the barrel,
 * and kicks the launcher back. The new body joins the live array and the
 * entries, so frames, goals and replays treat it like any other part.
 */
export function fireShot(world: World, entry: Entry, items: Body[], entries: Entry[]) {
  const { model, body } = entry;
  const profile = PARTS[model.kind].launcher as LauncherProfile;
  const aim = launchAim(model, profile, body.getAngle());
  const dir = { x: Math.cos(aim), y: Math.sin(aim) };
  const reach = PARTS[model.kind].w / 2 + PARTS[profile.shot].w / 2 + 2;
  const speed = model.launchSpeed ?? profile.speed;
  const at = body.getPosition();
  const shot: Body = {
    id: shotId(model.id),
    kind: profile.shot,
    x: at.x * PPM + dir.x * reach,
    y: at.y * PPM + dir.y * reach,
    a: 0,
    vx: dir.x * speed,
    vy: dir.y * speed,
    spin: 0,
  };
  items.push(shot);
  entries.push(...createEntries(world, [shot]));
  if (profile.recoil > 0 && body.isDynamic())
    body.applyLinearImpulse(Vec2(-dir.x * profile.recoil, -dir.y * profile.recoil), body.getWorldCenter(), true);
  markState(items, shot.id, 'launched');
}
