import { h, render } from 'preact';
import { PlacePart, MovePart, type PartAction } from '../components/kinetic/PartActions.tsx';
import { EditPart } from '../components/kinetic/EditPart.tsx';
import { partActionModel } from './part-action-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { unproject } from './camera.ts';
import { place, nudge, rotate, duplicate, remove } from './actions.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';

const rendered = new WeakMap<EditorState, string>();

export function performPartAction(s: EditorState, action: PartAction) {
  const model = partActionModel(s, readSaveStatus(s));
  if (action === 'place') {
    if (!model.canPlace) return;
    const x = (s.width / 2 - s.ox) / s.scale;
    const y = (s.height / 2 - s.oy) / s.scale;
    const point = s.orbit ? unproject(x - 480, y - 310, s.yaw, s.pitch) : { x: x - 480, y: y - 310 };
    place(s, point.x + 480, point.y + 310);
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
  const model = partActionModel(s, readSaveStatus(s));
  const key = JSON.stringify(model);
  if (rendered.get(s) === key) return;
  const props = { model, onAction: (action: PartAction) => performPartAction(s, action) };
  render(h(PlacePart, props), el('place-panel'));
  render(h(MovePart, props), el('move-panel'));
  render(h(EditPart, props), el('edit-panel'));
  rendered.set(s, key);
}
