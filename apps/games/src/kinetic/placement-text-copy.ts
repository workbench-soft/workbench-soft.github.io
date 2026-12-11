import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/placement-text/ru.ts';
import de from './i18n/text/placement-text/de.ts';
import fr from './i18n/text/placement-text/fr.ts';
import es from './i18n/text/placement-text/es.ts';
import zh from './i18n/text/placement-text/zh.ts';
import ja from './i18n/text/placement-text/ja.ts';
import ko from './i18n/text/placement-text/ko.ts';
import nb from './i18n/text/placement-text/nb.ts';

const en = {
  reopenLocal: 'Reopen the local project before placing a part.',
  reconnect: 'Reconnect before placing a part.',
  reset: 'Reset the simulation before placing a part.',
  viewer: 'View-only members cannot place parts.',
  control: 'Finish or recover the pending simulation action before placing a part.',
  localSaving: 'Wait for the local project to finish saving.',
  localRecover: 'Recover or reopen the local project before placing a part.',
  membership: 'Room membership is required to place a part.',
  protocol: 'Room editing is unavailable. Reconnect to check support.',
  storageError: 'Local edit storage is unavailable. Reload before placing a part.',
  storageOpening: 'Opening local edit storage before placing a part.',
  pending: 'Wait for the pending edit to be confirmed.',
  choosePart: 'Choose a part from the library to preview placement.',
  noStock: 'No stock or scene capacity remains for this part.',
  outside: 'Move the preview inside the workshop bounds before placing.',
  angleError: 'Enter a finite decimal angle. Use a dot or comma for decimals.',
  changed: 'Placement changed. Review the current preview before placing.',
  changedContinue: 'Placement changed. Review the current preview before continuing.',
  previewChanged: 'Placement preview changed. Review it before confirming.',
  savingLocal: 'Saving the placed part on this device…',
  waitingRoom: 'Waiting for the room to confirm placement…',
  notApplied: 'Placement was not applied. Review the saved or recovered design before trying again.',
  savedLocal: 'Saved on this device.',
  roomConfirmed: 'The room confirmed the placement.',
  added: '{name} added. {saved}',
  addedNext: '{name} added. {saved} Drag to move it or choose another part.',
  suggested: 'Suggested ramp below the ball. Confirm with Place or Enter, or choose your own position.',
  ready: 'Ready to place. The outlined preview uses this angle and size.',
};

export type PlacementText = typeof en;

/** Placement readiness, preview, confirmation and status text. */
export const placementTextCopy = defineCopy('placement.text', en, { ru, de, fr, es, zh, ja, ko, nb });
