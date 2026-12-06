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
import { settlePlacement } from './placement-confirmation.ts';
import { updateFeedback } from './feedback-ui.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';
import { updateQuickPlacement } from './quick-placement-ui.ts';
import { visibleSceneCentre } from './visible-scene-centre.ts';

const bound = new WeakSet<EditorState>();
const rendered = new WeakMap<EditorState, string>();

export function placementModel(s: EditorState) {
  const draft = placementDraft(s);
  const status = readSaveStatus(s);
  const base = placementBaseReason(s, status);
  const point = draft.kind ? (s.ghost ?? visibleSceneCentre(s)) : undefined;
  const reason = point ? placementPreview(s, point, status).reason : base;
  return {
    ...placementDescription(s),
    text: draft.text,
    error: draft.error,
    canPlace: !base && (!!s.ghost || !reason),
    state: !draft.kind ? 'idle' : reason ? 'invalid' : 'valid',
    status: reason || 'Ready to place. The outlined preview uses this angle and size.',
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
    updateFeedback('notice', 'Placement changed. Review the current preview before continuing.');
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
      onPlace: () => placeAtCentre(s, context),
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
