import { h, render } from 'preact';
import { PlacementPanel } from '../components/kinetic/PlacementPanel.tsx';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { placementDraft, changePlacementAngle, stepPlacementAngle } from './placement-draft.ts';
import { placementDescription, placementBaseReason, placementPreview } from './placement-preview.ts';
import { placementContext, placementUnchanged } from './placement-context.ts';
import { readSaveStatus } from './save-status-state.ts';
import { placeAtCentre } from './placement-action.ts';
import { observeEditSettlement } from './edit-settlement.ts';
import { drawing, drawingStatus, drawsPath } from './drawn-path-draft.ts';
import { settlePlacement } from './placement-confirmation.ts';
import { updateFeedback } from './feedback-ui.ts';
import { placementTextCopy } from './placement-text-copy.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { updateQuickPlacement } from './quick-placement-ui.ts';
import { defaultPlacement, rampSuggestionSource } from './starter-ramp-placement.ts';

const bound = new WeakSet<EditorState>();
const rendered = new WeakMap<EditorState, string>();

export function placementModel(s: EditorState) {
  const draft = placementDraft(s);
  const status = readSaveStatus(s);
  const base = placementBaseReason(s, status);
  // Ordinary pointer moves do not measure layout. Only the explicit starter ramp needs a second target.
  const target = draft.kind && (!s.ghost || rampSuggestionSource(s)) ? defaultPlacement(s) : undefined;
  const point = draft.kind ? (s.ghost ?? target?.point) : undefined;
  const reason = point ? placementPreview(s, point, status).reason : base;
  const targetValid = s.ghost && target ? placementPreview(s, target.point, status).valid : !!s.ghost || !reason;
  const guide = drawingStatus(s);
  const drawn = !!guide && drawing(s).points.length > 0;
  const canPlace = !base && (drawn || targetValid);
  return {
    ...placementDescription(s),
    text: draft.text,
    error: draft.error,
    canPlace,
    suggested: target?.suggested ?? false,
    finish: drawn,
    drawn: drawsPath(s),
    state: !draft.kind ? 'idle' : (drawn ? base : reason) ? 'invalid' : 'valid',
    status:
      (drawn ? base || guide : reason || guide) ||
      (target?.suggested ? placementTextCopy().suggested : placementTextCopy().ready),
  };
}
export type PlacementModel = ReturnType<typeof placementModel>;

export function rotatePlacement(s: EditorState, direction: -1 | 1) {
  if (!stepPlacementAngle(s, direction)) return;
  s.invalidate();
  updatePlacement(s);
}

export function updatePlacement(s: EditorState) {
  if (!bound.has(s)) {
    bound.add(s);
    observeEditSettlement(s, (edit, accepted) => settlePlacement(s, edit, accepted));
  }
  const model = placementModel(s);
  const context = placementContext(s);
  updateQuickPlacement(s, model, context);
  const generation = placementDraft(s).generation;
  const key = JSON.stringify([model, context]);
  if (rendered.get(s) === key) return;
  rendered.set(s, key);
  const current = () => {
    if (placementUnchanged(s, context)) return true;
    updateFeedback('notice', placementTextCopy().changedContinue);
    return false;
  };
  render(
    h(PlacementPanel, {
      model,
      onAngle: (text) => {
        if (!current() || !changePlacementAngle(s, generation, text)) return;
        s.invalidate();
        updatePlacement(s);
      },
      onRotate: (direction) => {
        if (current()) rotatePlacement(s, direction);
      },
      onPlace: () => placeAtCentre(s, context, model.suggested),
      onCancel: () => {
        if (!current()) return;
        setTool(s, 'select');
        closeCompactPanels(true);
        s.board.focus({ preventScroll: true });
      },
    }),
    el('place-panel'),
  );
}
