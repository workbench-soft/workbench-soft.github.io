import { admitStrokes, type StrokeAllowance } from './stroke-admission.ts';
import { firstStrokeTerrainContact } from './stroke-terrain-contact.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import { normalQuat, SPATIAL_DEPTH, type Quat } from '../machine-space.ts';
import { WORLD } from '../machine.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import type { SpatialStroke } from './stroke-types.ts';
import { meshInFrame } from './stroke-volume-frame.ts';
import { firstStrokeMeshContact } from './stroke-mesh-contact.ts';

export type StrokePlacement = Readonly<{ stroke: unknown; origin: V3; pose: Quat }>;
type Budget = ReturnType<typeof admitStrokes>;
type BudgetFailure = Extract<Budget, { ok: false }>;

export type StrokePlacementResult =
  | { ok: true; usage: Extract<Budget, { ok: true }>['usage'] }
  | { ok: false; reason: 'budget'; budget: BudgetFailure }
  | { ok: false; reason: 'geometry'; index: number }
  | { ok: false; reason: 'world-bounds'; index: number }
  | { ok: false; reason: 'terrain-wall'; index: number; terrainId: string }
  | { ok: false; reason: 'stroke-contact'; index: number; otherIndex: number };

function validFrame({ origin, pose }: StrokePlacement): boolean {
  return (
    Array.isArray(origin) &&
    origin.length === 3 &&
    Number.isFinite(origin[0]) &&
    Number.isFinite(origin[1]) &&
    Number.isFinite(origin[2]) &&
    Array.isArray(pose) &&
    pose.length === 4 &&
    pose.every((n) => Number.isFinite(n)) &&
    Math.abs(Math.hypot(...pose) - 1) <= 1e-6
  );
}

function withinWorld([x, y, z]: V3): boolean {
  return Math.abs(x) <= WORLD && Math.abs(y) <= WORLD && Math.abs(z) <= SPATIAL_DEPTH;
}

/** Validate the complete proposed stroke set before a caller commits a blueprint. */
export function validateStrokePlacements(
  ordinaryParts: number,
  placements: readonly StrokePlacement[],
  allowances: ReadonlyMap<string, StrokeAllowance>,
  terrain: readonly TerrainPiece[],
): StrokePlacementResult {
  const budget = admitStrokes(
    ordinaryParts,
    placements.map(({ stroke }) => stroke),
    allowances,
  );
  if (!budget.ok) return { ok: false, reason: 'budget', budget };
  const meshes: { points: V3[]; indices: Uint32Array }[] = [];
  for (const [index, placement] of placements.entries()) {
    if (!validFrame(placement)) return { ok: false, reason: 'geometry', index };
    const pose = normalQuat(placement.pose);
    const stroke = placement.stroke as SpatialStroke;
    const allowance = allowances.get(stroke.profile);
    if (!allowance) return { ok: false, reason: 'geometry', index };
    const compiled = compileStrokeMesh(stroke, allowance.profile);
    if (!compiled.ok) return { ok: false, reason: 'geometry', index };
    const worldVertices = meshInFrame(compiled.mesh, placement.origin, pose, [0, 0, 0], [0, 0, 0, 1]);
    if (!withinWorld(placement.origin) || !worldVertices.every(withinWorld)) {
      return { ok: false, reason: 'world-bounds', index };
    }
    const terrainId = firstStrokeTerrainContact(compiled.mesh, placement.origin, pose, terrain);
    if (terrainId) return { ok: false, reason: 'terrain-wall', index, terrainId };
    meshes.push({ points: worldVertices, indices: compiled.mesh.indices });
  }
  const contact = firstStrokeMeshContact(meshes);
  if (contact) return { ok: false, reason: 'stroke-contact', ...contact };
  return { ok: true, usage: budget.usage };
}
