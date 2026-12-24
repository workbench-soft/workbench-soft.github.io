import { planarBlocker } from '../shared/machine-planar-placement.ts';
import { overlapNotice } from './planar-placement-guard.ts';
import { PARTS, WORLD, isPart, type Part } from '../shared/machine.ts';
import { partName } from './part-name.ts';
import { drawing, drawsPath } from './drawn-path-draft.ts';
import { placementTextCopy } from './placement-text-copy.ts';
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
  if (!s.placement) return placementTextCopy().choosePart;
  const draft = placementDraft(s);
  return draft.error || (!canAddPart(s.design.parts, s.level, s.placement) ? placementTextCopy().noStock : '');
}

export function placementPreview(s: EditorState, point: PlacementPoint, status?: SaveStatus) {
  const draft = placementDraft(s);
  const baseReason = placementBaseReason(s, status);
  if (!draft.kind) return { reason: baseReason, valid: false };
  const finite = Number.isFinite(point.x) && Number.isFinite(point.y);
  const inside = finite && Math.abs(point.x) <= WORLD && Math.abs(point.y) <= WORLD;
  const raw: Part = {
    id: 'placement-preview',
    kind: draft.kind,
    x: point.x,
    y: point.y,
    ...(point.z === undefined ? {} : { z: point.z }),
    ...(point.q === undefined ? {} : { q: point.q }),
    a: point.q ? 0 : draft.angle,
    ...(drawsPath(s) ? { path: drawing(s).path } : {}),
  };
  // Spatial callers already snap their landing in all three axes.
  const snap = inside && !point.q ? placementSnap(s, raw) : point;
  const level = getLevel(s.level);
  const free = { ...raw, x: snap.x, y: snap.y };
  const part = hasPlacementRules(level) ? snapToSocket(level!, free, s.design.parts) : free;
  const bounds = !inside || !isPart(part) ? placementTextCopy().outside : '';
  const terrain = bounds || !hasPlacementRules(level) ? undefined : placementIssue(level!, part, s.design.parts);
  const near = terrain === 'terrain-socket-kind' ? nearbySocket(level!, part)?.accepts : undefined;
  const blocker = bounds || point.q ? undefined : planarBlocker([part], s.design.parts);
  const reason =
    baseReason ||
    bounds ||
    (terrain ? placementText(terrain, s.level, near) : '') ||
    (blocker ? overlapNotice(blocker) : '');
  // `seated` marks a part that took a niche pose; a spatial placement keeps that pose.
  const seated = part !== free;
  return { part, snap: { ...snap, x: part.x, y: part.y }, reason, valid: !reason, finite, terrain, seated, blocker };
}

export function placementDescription(s: Pick<EditorState, 'placement'>) {
  const draft = placementDraft(s);
  const definition = draft.kind && PARTS[draft.kind];
  return definition && draft.kind
    ? { name: partName(draft.kind), size: `${definition.w} × ${definition.h} px`, angle: angleText(draft.angle) + '°' }
    : { name: '', size: '', angle: '' };
}
