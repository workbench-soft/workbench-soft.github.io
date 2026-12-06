import { h, render } from 'preact';
import { MovePart, type PartAction } from '../components/kinetic/PartActions.tsx';
import { EditPart } from '../components/kinetic/EditPart.tsx';
import { partActionModel } from './part-action-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { nudge, rotate, duplicate, remove } from './actions.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { placeAtCentre } from './placement-action.ts';
import { updatePlacement } from './placement-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function performPartAction(s: EditorState, action: PartAction) {
  const model = partActionModel(s, readSaveStatus(s));
  if (action === 'place') {
    placeAtCentre(s);
    return;
  }
  if (action === 'left' || action === 'right' || action === 'up' || action === 'down') {
    if (model.canMove)
      nudge(
        s,
        action === 'left' ? -10 : action === 'right' ? 10 : 0,
        action === 'up' ? -10 : action === 'down' ? 10 : 0,
      );
    return;
  }
  if (action === 'duplicate') {
    if (model.canDuplicate) duplicate(s);
    else if (model.group) updateFeedback('notice', model.duplicateNote);
  } else if (action === 'delete') {
    if (model.canDelete) remove(s);
    else if (model.group) updateFeedback('notice', model.deleteNote);
  } else if (model.canChange && (action === 'rotate-left' || action === 'rotate-right'))
    rotate(s, action === 'rotate-left' ? -1 : 1);
}

export function updatePartActions(s: EditorState) {
  updatePlacement(s);
  const model = partActionModel(s, readSaveStatus(s));
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  const props = { model, onAction: (action: PartAction) => performPartAction(s, action) };
  render(h(MovePart, props), el('move-panel'));
  render(h(EditPart, props), el('edit-panel'));
  rendered.set(s, key);
}
