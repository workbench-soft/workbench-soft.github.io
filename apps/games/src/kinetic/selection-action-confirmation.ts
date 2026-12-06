import type { Blueprint } from '../shared/machine.ts';
import { fragmentEditSignature, isFragmentEdit, type FragmentEdit } from '../shared/machine-fragment-command.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { linkSignature } from '../shared/machine-wire-roles.ts';
import { replaceSelection, selectionVersion } from './selection-state.ts';
import { selectionActor } from './selection-action-context.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import { partCount, connectionCount } from './selection-action-model.ts';
import { inspector } from './inspector.ts';
import type { EditorState } from './state.ts';

export type SelectionMutation = FragmentEdit;
type Pending = {
  signature: string;
  edit: SelectionMutation;
  action: 'duplicate' | 'paste' | 'delete';
  actor?: string;
  room: string;
  level: number;
  selection: number;
  externalLinks: number;
};
const pending = new WeakMap<EditorState, Pending>();
const signature = (edit: FragmentEdit) => JSON.stringify([edit.t, fragmentEditSignature(edit)]);

export function rememberSelectionAction(
  s: EditorState,
  edit: SelectionMutation,
  action: Pending['action'],
  externalLinks = 0,
) {
  pending.set(s, {
    signature: signature(edit),
    edit,
    action,
    actor: selectionActor(s),
    room: s.room,
    level: s.level,
    selection: selectionVersion(s),
    externalLinks,
  });
  selectionFeedback(
    s,
    s.localSend
      ? 'Saving the selection change on this device…'
      : 'Waiting for the room to confirm the selection change…',
  );
}

function includesFragment(design: Blueprint, fragment: Blueprint) {
  const parts = new Map(design.parts.map((part) => [part.id, part]));
  const links = new Map(design.links.map((link) => [link.id, link]));
  return (
    fragment.parts.every((part) => parts.has(part.id) && samePose(parts.get(part.id)!, part)) &&
    fragment.links.every(
      (link) =>
        links.has(link.id) &&
        JSON.stringify(linkSignature(links.get(link.id)!)) === JSON.stringify(linkSignature(link)),
    )
  );
}

// Success follows durable storage and an applied scene; a stage refusal can report failure before sending.
export function settleSelectionAction(s: EditorState, edit: object, accepted: boolean) {
  const entry = pending.get(s);
  if (!entry || !isFragmentEdit(edit) || entry.signature !== signature(edit)) return;
  pending.delete(s);
  if (entry.actor !== selectionActor(s) || entry.room !== s.room || entry.level !== s.level) return;
  if (!accepted) {
    selectionFeedback(
      s,
      s.localSend
        ? 'The local selection change could not be saved. Review Local projects before trying again.'
        : 'Selection change was not applied. Review the saved or recovered design before trying again.',
    );
    inspector(s);
    return;
  }
  const inserted = entry.edit.t === 'insert-fragment' ? entry.edit.fragment : undefined;
  if (
    inserted &&
    s.connected &&
    s.phase === 'edit' &&
    selectionVersion(s) === entry.selection &&
    includesFragment(s.design, inserted)
  )
    replaceSelection(
      s,
      inserted.parts.map((part) => part.id),
      inserted.parts[0]?.id,
    );
  const count = inserted?.parts.length ?? (entry.edit.t === 'delete-parts' ? entry.edit.bases.length : 0);
  const verb = entry.action === 'duplicate' ? 'Duplicated' : entry.action === 'paste' ? 'Pasted' : 'Deleted';
  const omitted = entry.externalLinks ? `${connectionCount(entry.externalLinks)} to other parts omitted. ` : '';
  selectionFeedback(
    s,
    `${verb} ${partCount(count)}. ${omitted}${s.localSend ? 'Saved on this device.' : 'The room confirmed the change.'}`,
  );
  inspector(s);
}
