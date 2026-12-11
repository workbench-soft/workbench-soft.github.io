import type { Vec2Value } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { fieldForce, fieldProfile } from './machine-field-force.ts';
import { isPowered } from './machine-signals.ts';
import { isBurning } from './machine-fire-state.ts';
import { heatsFrom, type AirJet } from './machine-air-profile.ts';

export type Air = NonNullable<ReturnType<typeof fieldProfile>>;
export type Blow = { origin: Vec2Value; ux: number; uy: number; air: Air; scale: number };

export const jetAir = (jet: AirJet): Air => ({ kind: 'fan', range: jet.range, strength: jet.strength, cone: jet.cone });

// A belt fan turns, so every blow follows the angle the part was placed at.
export function blowFrom(entry: Entry, air: Air, scale = 1): Blow {
  const a = entry.model.a;
  return { origin: entry.body.getPosition(), ux: Math.cos(a), uy: Math.sin(a), air, scale };
}

/** The flow of `blow` on `target`, or undefined when the target is out of its cone or range. */
export function airOn(blow: Blow, target: Entry, mass = target.body.getMass()) {
  const point = target.body.getPosition();
  const velocity = target.body.getLinearVelocity();
  const dx = point.x - blow.origin.x;
  const dy = point.y - blow.origin.y;
  const speed = velocity.x * blow.ux + velocity.y * blow.uy;
  return fieldForce(blow.air, target.model.kind, dx, dy, blow.ux, blow.uy, { mass, speed });
}

/** Blows from powered fans and turning belt fans; their own updaters already push bodies. */
export function fanBlows(entries: Entry[], items: Body[]): () => Blow[] {
  const fans = entries.filter(({ model }) => PARTS[model.kind].field === 'fan');
  const beltFans = entries.filter(({ model }) => PARTS[model.kind].runner?.mode === 'fan');
  return () => {
    const blows: Blow[] = [];
    for (const entry of fans) {
      const air = fieldProfile(entry.model.kind);
      if (air && isPowered(items, entry.model)) blows.push(blowFrom(entry, air));
    }
    for (const entry of beltFans) {
      const runner = PARTS[entry.model.kind].runner;
      if (runner?.mode !== 'fan') continue;
      const scale = Math.min(1, Math.abs(entry.body.getAngularVelocity()) / runner.full);
      if (scale >= 0.02) blows.push(blowFrom(entry, jetAir(runner), scale));
    }
    return blows;
  };
}

/** Whether a burning fire part sits under `entry`, within `reach` px and its width. */
export function flameBelow(fire: Entry[], items: Body[], entry: Entry, reach: number): boolean {
  const p = entry.body.getPosition();
  const half = PARTS[entry.model.kind].w / 2;
  return fire.some((flame) => {
    if (flame === entry || !isBurning(items, flame.model.id)) return false;
    const q = flame.body.getPosition();
    return heatsFrom(p.x * PPM, p.y * PPM, half, q.x * PPM, q.y * PPM, reach);
  });
}
