import { isPart, type Part } from '../shared/machine.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';
import { placementTextCopy } from './placement-text-copy.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { EditorState } from './state.ts';
import { selectOnly, selectionVersion } from './selection-state.ts';
import { selectionActor } from './selection-action-context.ts';
import { armPlacement, placementDraft } from './placement-draft.ts';
import { repeatPlacement } from './placement-mode.ts';
import { updateFeedback } from './feedback-ui.ts';
import { rememberSuggestedSource } from './part-suggestion-state.ts';
import { inspector } from './inspector.ts';
import { updateToolCursor } from './tool-cursor.ts';

type Pending = {
  part: Part;
  room: string;
  actor?: string;
  level: number;
  selection: number;
  generation: number;
  repeat: boolean;
  single: boolean;
};
const pending = new WeakMap<EditorState, Pending>();

export function rememberPlacement(s: EditorState, part: Part, single = false) {
  pending.set(s, {
    part: { ...part },
    room: s.room,
    actor: selectionActor(s),
    level: s.level,
    selection: selectionVersion(s),
    generation: placementDraft(s).generation,
    repeat: repeatPlacement(s),
    single,
  });
}

export function forgetPlacement(s: EditorState) {
  pending.delete(s);
}

export function settlePlacement(s: EditorState, edit: object, accepted: boolean) {
  const entry = pending.get(s);
  if (!entry || !('t' in edit) || edit.t !== 'put' || !('part' in edit) || !isPart(edit.part)) return;
  if (!samePose(entry.part, edit.part)) return;
  pending.delete(s);
  if (entry.actor !== selectionActor(s) || entry.room !== s.room || entry.level !== s.level) return;
  if (!accepted) {
    updateFeedback('notice', placementTextCopy().notApplied);
    inspector(s);
    return;
  }
  const part = s.design.parts.find((item) => item.id === entry.part.id);
  let finished = false;
  if (
    part &&
    samePose(part, entry.part) &&
    s.connected &&
    s.phase === 'edit' &&
    entry.selection === selectionVersion(s) &&
    entry.generation === placementDraft(s).generation
  ) {
    selectOnly(s, part.id);
    if (entry.single || (!entry.repeat && !repeatPlacement(s))) {
      armPlacement(s, null);
      s.ghost = null;
      updateToolCursor(s);
      finished = true;
    }
    rememberSuggestedSource(s, part.id);
  }
  const copy = placementTextCopy();
  const saved = s.localSend ? copy.savedLocal : copy.roomConfirmed;
  const focused = typeof document === 'undefined' ? undefined : document.activeElement;
  const restoreFocus = finished && !!focused?.closest('#place-panel, #quick-placement');
  updateFeedback('notice', fill(finished ? copy.addedNext : copy.added, { name: partName(entry.part.kind), saved }));
  inspector(s);
  if (restoreFocus) s.board.focus({ preventScroll: true });
}
