import type { EditorState } from './state.ts';
import { isPart, type Part, WORLD } from '../shared/machine.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { placementDraft } from './placement-draft.ts';
import { repeatPlacement } from './placement-mode.ts';
import { placementPreview } from './placement-preview.ts';
import { readSaveStatus } from './save-status-state.ts';
import { placementSnap } from './placement-snap.ts';
import { sceneBounds } from './viewport-fit.ts';
import { visibleSceneCentre, visibleSceneRegion, type Rectangle } from './visible-scene-centre.ts';

type Intent = { room: string; generation: number; ball: Part };
const intents = new WeakMap<EditorState, Intent>();

export function rememberRampSuggestion(s: EditorState) {
  const ball = s.design.parts[0];
  if (s.placement !== 'ramp' || s.design.parts.length !== 1 || ball?.kind !== 'ball') return;
  intents.set(s, { room: s.room, generation: placementDraft(s).generation, ball: { ...ball } });
}

export function rampSuggestionSource(s: EditorState) {
  const intent = intents.get(s);
  if (!intent) return;
  const draft = placementDraft(s);
  const ball = s.design.parts[0];
  if (
    s.room !== intent.room ||
    s.level !== -1 ||
    s.phase !== 'edit' ||
    s.design.parts.length !== 1 ||
    s.design.links.length ||
    !ball ||
    !samePose(ball, intent.ball) ||
    draft.kind !== 'ramp' ||
    draft.generation !== intent.generation ||
    repeatPlacement(s)
  )
    return;
  return ball;
}

export function suggestedRampPoint(s: EditorState, area: Rectangle) {
  const ball = rampSuggestionSource(s);
  if (!ball) return;
  const draft = placementDraft(s);
  const point = { x: ball.x + 28, y: ball.y + 72 };
  if (Math.abs(point.x) > WORLD || Math.abs(point.y) > WORLD) return;
  const raw: Part = { id: 'placement-preview', kind: 'ramp', ...point, a: draft.angle };
  const snap = placementSnap(s, raw);
  const part = { ...raw, x: snap.x, y: snap.y };
  const dx = part.x - ball.x;
  const dy = part.y - ball.y;
  // Leave vertical clearance above the uphill end even after grid/mechanical snapping.
  if (!isPart(part) || dx < 5 || dx > 55 || dy < 60 || dy > 95) return;
  const bounds = sceneBounds([part, ball], [], s.orbit ? s : undefined);
  const inside =
    bounds.left * s.scale + s.ox >= area.left &&
    bounds.right * s.scale + s.ox <= area.right &&
    bounds.top * s.scale + s.oy >= area.top &&
    bounds.bottom * s.scale + s.oy <= area.bottom;
  return inside ? point : undefined;
}

function clearCentre(s: EditorState, point: { x: number; y: number }, area?: Rectangle) {
  const status = readSaveStatus(s);
  if (!placementPreview(s, point, status).blocker) return point;
  const region = area ?? visibleSceneRegion(s);
  const width = region.right - region.left;
  const height = region.bottom - region.top;
  // Search a bounded set of visible positions; never relocate explicit pointer placement.
  for (const fraction of [0.15, 0.3, 0.45]) {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const x = (region.left + region.right) / 2 + dx * fraction * width;
      const y = (region.top + region.bottom) / 2 + dy * fraction * height;
      const candidate = visibleSceneCentre(s, { left: x, right: x, top: y, bottom: y });
      if (placementPreview(s, candidate, status).valid) return candidate;
    }
  }
  return point;
}

export function defaultPlacement(s: EditorState, area?: Rectangle) {
  const suggested = rampSuggestionSource(s) && suggestedRampPoint(s, area ?? visibleSceneRegion(s));
  if (suggested) return { point: suggested, suggested: true };
  const centre = area ? visibleSceneCentre(s, area) : visibleSceneCentre(s);
  return { point: clearCentre(s, centre, area), suggested: false };
}
