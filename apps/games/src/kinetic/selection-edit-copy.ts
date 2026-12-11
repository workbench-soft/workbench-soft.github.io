import { defineCopy, fill, pluralOf } from './i18n/define.ts';
import ru from './i18n/text/selection-edit/ru.ts';
import de from './i18n/text/selection-edit/de.ts';
import fr from './i18n/text/selection-edit/fr.ts';
import es from './i18n/text/selection-edit/es.ts';
import zh from './i18n/text/selection-edit/zh.ts';
import ja from './i18n/text/selection-edit/ja.ts';
import ko from './i18n/text/selection-edit/ko.ts';
import nb from './i18n/text/selection-edit/nb.ts';

const en = {
  parts: { one: '{n} part', few: '{n} parts', many: '{n} parts', other: '{n} parts' },
  connections: { one: '{n} connection', few: '{n} connections', many: '{n} connections', other: '{n} connections' },
  savingLocal: 'Saving the selection change on this device…',
  waitingRoom: 'Waiting for the room to confirm the selection change…',
  localFailed: 'The local selection change could not be saved. Review Local projects before trying again.',
  notApplied: 'Selection change was not applied. Review the saved or recovered design before trying again.',
  duplicated: 'Duplicated {parts}. {omitted}{saved}',
  pasted: 'Pasted {parts}. {omitted}{saved}',
  deleted: 'Deleted {parts}. {omitted}{saved}',
  omitted: '{connections} to other parts omitted. ',
  savedLocal: 'Saved on this device.',
  roomConfirmed: 'The room confirmed the change.',
  reopenLocal: 'Reopen the local project before changing parts.',
  reconnect: 'Reconnect before changing the selection.',
  runPending: 'Wait for the saved simulation action before changing the selection.',
  reset: 'Reset the simulation before changing parts.',
  localSaving: 'Wait for the local project to finish saving.',
  localRecover: 'Recover or reopen the local project before changing parts.',
  membership: 'Room membership is required to change parts.',
  viewer: 'View-only members can copy parts but cannot change the workshop.',
  protocol: 'Selection editing is unavailable in this room. Reconnect to check support.',
  storageError: 'Local edit storage is unavailable. Reload before editing.',
  storageOpening: 'Opening local edit storage before editing.',
  pending: 'Wait for the pending edit to be confirmed.',
  fit: 'The whole selection must fit 24 px right and down inside the workshop to duplicate.',
  noRoom: 'There is not enough room or available inventory to duplicate the whole selection.',
  selectParts: 'Select one or more editable parts to copy, duplicate or delete.',
  inside: '{parts} · {connections} inside the selection. ',
  external: '{connections} to other parts will be left out of copies.',
  keepsAll: 'Copies keep all internal connections.',
  changed: 'Your selection or workshop changed. Review the current selection before trying again.',
  cannotDuplicate: 'This selection cannot be duplicated. Review its parts and connections.',
  notQueued: 'The selection change could not be queued. Wait for synchronization and try again.',
  belt: 'Belt connections',
  gear: 'Gear connections',
  air: 'Air connections',
  signal: 'Signal connections',
  links: 'Connections',
  pulse: 'Pulse button controls',
  switch: 'Switch controls',
  settings: 'Part settings',
  moveBeforeView: 'Move cancelled before changing the view.',
};

export type SelectionEditText = typeof en;

/** Selection actions: copy, duplicate, paste and delete reasons, results and inspector shortcuts. */
export const selectionEditCopy = defineCopy('selection.edit', en, { ru, de, fr, es, zh, ja, ko, nb });

type Forms = SelectionEditText['parts'];
const count = (forms: Forms, n: number) => {
  const form = pluralOf(selectionEditCopy().lang, n);
  return fill(form === 'one' || form === 'few' || form === 'many' ? forms[form] : forms.other, { n });
};

/** "3 parts" in the page language. */
export const partsText = (n: number) => count(selectionEditCopy().parts, n);
/** "2 connections" in the page language. */
export const connectionsText = (n: number) => count(selectionEditCopy().connections, n);
