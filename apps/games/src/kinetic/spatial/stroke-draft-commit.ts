import type { TerrainPiece } from '../../shared/machine-terrain-types.ts';
import type { StrokeAllowance } from '../../shared/spatial-stroke/stroke-admission.ts';
import {
  validateStrokePlacements,
  type StrokePlacement,
  type StrokePlacementResult,
} from '../../shared/spatial-stroke/stroke-placement-validation.ts';
import { strokeDraftPlacement, type StrokeDraft } from './stroke-draft.ts';

type Admission = Extract<StrokePlacementResult, { ok: true }>;
type Refusal = Extract<StrokePlacementResult, { ok: false }>;
export type StrokeProposalContext = Readonly<{
  ordinaryParts: number;
  placements: readonly StrokePlacement[];
  allowances: ReadonlyMap<string, StrokeAllowance>;
  terrain: readonly TerrainPiece[];
}>;
export type StrokeProposal =
  | { ok: true; index: number; placements: readonly StrokePlacement[]; usage: Admission['usage'] }
  | { ok: false; reason: 'incomplete' | 'invalid-draft' | 'invalid-replacement' }
  | { ok: false; reason: 'placement'; refusal: Refusal };

/** Prepare a complete candidate. The room must still check the command against its current revision. */
export function prepareStrokeProposal(
  draft: StrokeDraft,
  context: StrokeProposalContext,
  replaceIndex?: number,
): StrokeProposal {
  if (draft.nodes.length < 2) return { ok: false, reason: 'incomplete' };
  const placement = strokeDraftPlacement(draft);
  if (!placement) return { ok: false, reason: 'invalid-draft' };
  const { ordinaryParts, placements, allowances, terrain } = context;
  if (
    replaceIndex !== undefined &&
    (!Number.isInteger(replaceIndex) || replaceIndex < 0 || replaceIndex >= placements.length)
  ) {
    return { ok: false, reason: 'invalid-replacement' };
  }
  const index = replaceIndex ?? placements.length;
  const proposed = [...placements];
  proposed[index] = placement;
  const result = validateStrokePlacements(ordinaryParts, proposed, allowances, terrain);
  if (!result.ok) return { ok: false, reason: 'placement', refusal: result };
  return { ok: true, index, placements: proposed, usage: result.usage };
}
