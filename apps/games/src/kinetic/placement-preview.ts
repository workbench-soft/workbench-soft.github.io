import { PARTS, WORLD, isPart, type Part } from '../shared/machine.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { placementDraft, angleText } from './placement-draft.ts';
import { placementEditReason } from './placement-readiness.ts';
import { placementSnap } from './placement-snap.ts';
import { getLevel } from '../shared/machine-levels.ts';
import { hasPlacementRules, nearbySocket, placementIssue, snapToSocket } from '../shared/machine-terrain-placement.ts';
import { placementText } from './terrain-reason.ts';

/** Where a library part would go; a spatial placement adds its depth and turn. */
export type PlacementPoint = Pick<Part, 'x' | 'y' | 'z' | 'q'>;

export function placementBaseReason(s: EditorState, status?: SaveStatus) {
  const readiness = placementEditReason(s, status);
  if (readiness) return readiness;
  if (!s.placement) return 'Choose a part from the library to preview placement.';
  const draft = placementDraft(s);
  return (
    draft.error ||
    (!canAddPart(s.design.parts, s.level, s.placement) ? 'No stock or scene capacity remains for this part.' : '')
  );
}

export function placementPreview(s: EditorState, point: PlacementPoint, status?: SaveStatus) {
  const draft = placementDraft(s);
  const baseReason = placementBaseReason(s, status);
  if (!draft.kind) return { reason: baseReason, valid: false };
  const finite = Number.isFinite(point.x) && Number.isFinite(point.y);
  const inside = finite && Math.abs(point.x) <= WORLD && Math.abs(point.y) <= WORLD;
  const raw: Part = { id: 'placement-preview', kind: draft.kind, ...point, a: draft.angle };
  const snap = inside ? placementSnap(s, raw) : point;
  const level = getLevel(s.level);
  const free = { ...raw, x: snap.x, y: snap.y };
  const part = hasPlacementRules(level) ? snapToSocket(level!, free, s.design.parts) : free;
  const bounds = !inside || !isPart(part) ? 'Move the preview inside the workshop bounds before placing.' : '';
  const terrain = bounds || !hasPlacementRules(level) ? undefined : placementIssue(level!, part, s.design.parts);
  const near = terrain === 'terrain-socket-kind' ? nearbySocket(level!, part)?.accepts : undefined;
  const reason = baseReason || bounds || (terrain ? placementText(terrain, s.level, near) : '');
  // `seated` marks a part that took a niche pose; a spatial placement keeps that pose.
  const seated = part !== free;
  return { part, snap: { ...snap, x: part.x, y: part.y }, reason, valid: !reason, finite, terrain, seated };
}

export function placementDescription(s: Pick<EditorState, 'placement'>) {
  const draft = placementDraft(s);
  const definition = draft.kind && PARTS[draft.kind];
  return definition
    ? { name: definition.name, size: `${definition.w} × ${definition.h} px`, angle: angleText(draft.angle) + '°' }
    : { name: '', size: '', angle: '' };
}
