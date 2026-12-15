import type { V3 } from '../../shared/machine-tunnel-frame.ts';
import type { StrokeAllowance } from '../../shared/spatial-stroke/stroke-admission.ts';
import { compileStrokeMesh } from '../../shared/spatial-stroke/stroke-mesh.ts';
import { STROKE_MAX_NODES } from '../../shared/spatial-stroke/stroke-types.ts';
import { appendStrokeNode, strokeDraftPlacement, type StrokeDraft, type StrokeDraftPlacement } from './stroke-draft.ts';

type Compilation = ReturnType<typeof compileStrokeMesh>;
type MeshFailure = Extract<Compilation, { ok: false }>;
type DraftFailure = { ok: false; reason: 'node-limit' | 'invalid-node' | 'invalid-draft' | 'unauthorized-profile' };
export type StrokeDraftPreview =
  | { state: 'incomplete' }
  | { state: 'invalid'; error: MeshFailure | DraftFailure }
  | { state: 'geometry'; placement: StrokeDraftPlacement; compiled: Extract<Compilation, { ok: true }> };

/** Geometry preview only. Placement admission still checks the complete proposed blueprint. */
export function previewStrokeDraft(
  draft: StrokeDraft,
  allowances: ReadonlyMap<string, StrokeAllowance>,
  pointer?: V3,
): StrokeDraftPreview {
  let candidate = draft;
  if (pointer !== undefined) {
    if (draft.nodes.length >= STROKE_MAX_NODES) return { state: 'invalid', error: { ok: false, reason: 'node-limit' } };
    const appended = appendStrokeNode(draft, pointer);
    if (!appended) return { state: 'invalid', error: { ok: false, reason: 'invalid-node' } };
    candidate = appended;
  }
  if (candidate.nodes.length < 2) return { state: 'incomplete' };
  const placement = strokeDraftPlacement(candidate);
  if (!placement) return { state: 'invalid', error: { ok: false, reason: 'invalid-draft' } };
  const allowance = allowances.get(placement.stroke.profile);
  if (!allowance) return { state: 'invalid', error: { ok: false, reason: 'unauthorized-profile' } };
  const compiled = compileStrokeMesh(placement.stroke, allowance.profile);
  if (!compiled.ok) return { state: 'invalid', error: compiled };
  return { state: 'geometry', placement, compiled };
}
