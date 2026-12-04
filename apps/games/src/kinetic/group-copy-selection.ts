import type { DuplicateParts } from '../shared/machine-group-actions.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { linkSignature, copyLink } from '../shared/machine-wire-roles.ts';
import type { Link } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { replaceSelection, selectionEpoch, selectionIds } from './selection-state.ts';

export type CopySelection = { edit: DuplicateParts; links: Link[]; epoch: number; primary: string; level: number };

export function captureCopySelection(s: EditorState, edit: DuplicateParts): CopySelection {
  const mapping = new Map(edit.bases.map((part, i) => [part.id, edit.ids[i]]));
  return {
    edit: structuredClone(edit),
    links: s.design.links
      .filter((link) => mapping.has(link.from) && mapping.has(link.to))
      .map((link) => copyLink({ ...link, id: '', from: mapping.get(link.from)!, to: mapping.get(link.to)! })),
    epoch: selectionEpoch(s),
    primary: s.selected,
    level: s.level,
  };
}

export function applyCopySelection(s: EditorState, edit: DuplicateParts, intent: CopySelection): boolean {
  if (
    s.phase !== 'edit' ||
    s.level !== intent.level ||
    selectionEpoch(s) !== intent.epoch ||
    s.selected !== intent.primary
  )
    return false;
  const ids = selectionIds(s);
  if (
    ids.length !== edit.bases.length ||
    edit.dx !== intent.edit.dx ||
    edit.dy !== intent.edit.dy ||
    edit.bases.length !== intent.edit.bases.length ||
    edit.bases.some(
      (base, i) =>
        !ids.includes(base.id) || !samePose(base, intent.edit.bases[i]) || edit.ids[i] !== intent.edit.ids[i],
    )
  )
    return false;
  if (
    edit.bases.some(
      (base, i) =>
        !s.design.parts.some((part) =>
          samePose(part, { ...base, id: edit.ids[i], x: base.x + edit.dx, y: base.y + edit.dy }),
        ),
    )
  )
    return false;
  const copies = new Set(edit.ids);
  const actual = s.design.links.filter((link) => copies.has(link.from) || copies.has(link.to));
  const links = new Set(actual.map((link) => JSON.stringify(linkSignature({ ...link, id: '' }))));
  if (
    actual.length !== intent.links.length ||
    intent.links.some((link) => !links.has(JSON.stringify(linkSignature(link))))
  )
    return false;
  replaceSelection(s, edit.ids, edit.ids[edit.bases.findIndex((part) => part.id === intent.primary)]);
  return true;
}
