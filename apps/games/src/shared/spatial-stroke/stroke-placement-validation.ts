import { admitStrokes, type StrokeAllowance } from './stroke-admission.ts';
import { firstStrokeTerrainContact } from './stroke-terrain-contact.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { Quat } from '../machine-space.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import type { SpatialStroke } from './stroke-types.ts';

export type StrokePlacement = Readonly<{ stroke: unknown; origin: V3; pose: Quat }>;
type Budget = ReturnType<typeof admitStrokes>;
type BudgetFailure = Extract<Budget, { ok: false }>;

export type StrokePlacementResult =
  | { ok: true; usage: Extract<Budget, { ok: true }>['usage'] }
  | { ok: false; reason: 'budget'; budget: BudgetFailure }
  | { ok: false; reason: 'geometry'; index: number }
  | { ok: false; reason: 'terrain-wall'; index: number; terrainId: string };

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
  for (const [index, placement] of placements.entries()) {
    const stroke = placement.stroke as SpatialStroke;
    const allowance = allowances.get(stroke.profile);
    if (!allowance) return { ok: false, reason: 'geometry', index };
    const compiled = compileStrokeMesh(stroke, allowance.profile);
    if (!compiled.ok) return { ok: false, reason: 'geometry', index };
    const terrainId = firstStrokeTerrainContact(compiled.mesh, placement.origin, placement.pose, terrain);
    if (terrainId) return { ok: false, reason: 'terrain-wall', index, terrainId };
  }
  return { ok: true, usage: budget.usage };
}
