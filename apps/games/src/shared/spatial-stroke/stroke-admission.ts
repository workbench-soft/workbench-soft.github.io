import { compileStrokeMesh } from './stroke-mesh.ts';
import type { StrokeProfile } from './stroke-profile.ts';
import { isSpatialStroke } from './stroke-types.ts';

export type StrokeAllowance = Readonly<{ profile: StrokeProfile; count: number; materialUnits: number }>;
type ProfileUsage = { count: number; materialUnits: number };
export type StrokeUsage = { nodes: number; segments: number; profiles: ReadonlyMap<string, ProfileUsage> };
type Reason =
  | 'limits'
  | 'parts'
  | 'invalid'
  | 'unauthorized-profile'
  | 'geometry'
  | 'nodes'
  | 'segments'
  | 'count'
  | 'material';
type Admission = { ok: true; usage: StrokeUsage } | { ok: false; reason: Reason; index?: number };

const validLimit = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** Recompute the proposed blueprint's usage; a rejected edit never spends any stock. */
export function admitStrokes(
  ordinaryParts: number,
  strokes: readonly unknown[],
  allowances: ReadonlyMap<string, StrokeAllowance>,
): Admission {
  if (!validLimit(ordinaryParts)) return { ok: false, reason: 'limits' };
  for (const { count, materialUnits } of allowances.values()) {
    if (!validLimit(count) || !validLimit(materialUnits)) return { ok: false, reason: 'limits' };
  }
  if (ordinaryParts + strokes.length > 240) return { ok: false, reason: 'parts' };
  const profiles = new Map<string, ProfileUsage>();
  let nodes = 0;
  let segments = 0;
  for (const [index, stroke] of strokes.entries()) {
    if (!isSpatialStroke(stroke)) return { ok: false, reason: 'invalid', index };
    const allowance = allowances.get(stroke.profile);
    if (!allowance) return { ok: false, reason: 'unauthorized-profile', index };
    const used = profiles.get(stroke.profile) ?? { count: 0, materialUnits: 0 };
    if (used.count >= allowance.count) return { ok: false, reason: 'count', index };
    nodes += stroke.nodes.length;
    if (nodes > 512) return { ok: false, reason: 'nodes', index };
    const compiled = compileStrokeMesh(stroke, allowance.profile);
    if (!compiled.ok) return { ok: false, reason: 'geometry', index };
    segments += compiled.frames.length - 1;
    if (segments > 2048) return { ok: false, reason: 'segments', index };
    const materialUnits = compiled.path.materialLength * 16;
    if (materialUnits > allowance.materialUnits - used.materialUnits) return { ok: false, reason: 'material', index };
    profiles.set(stroke.profile, { count: used.count + 1, materialUnits: used.materialUnits + materialUnits });
  }
  return { ok: true, usage: { nodes, segments, profiles } };
}
