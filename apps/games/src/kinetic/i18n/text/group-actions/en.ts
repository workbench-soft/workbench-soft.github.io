import { forms } from '../../count-text.ts';

export default {
  notReadyLocal: 'The local project is not ready. Reopen it before editing this selection.',
  reconnect: 'Reconnect to duplicate or delete this selection.',
  reset: 'Reset the simulation before duplicating or deleting a selection.',
  localSaving: 'Wait for this local project to finish saving before editing this selection.',
  localRecover: 'Recover or reopen this local project before editing this selection.',
  membership: 'Room membership is required for group actions.',
  viewer: 'View-only members cannot duplicate or delete a selection.',
  unsupported: 'Group actions are unavailable in this room. Reconnect to check support.',
  storageError: 'Local edit storage is unavailable. Reload before editing this selection.',
  storageLoading: 'Opening local edit storage before editing this selection.',
  pending: 'Wait for the pending edit to be confirmed before editing this selection.',
  selectTwo: 'Select at least two existing editable parts. Locked mission parts cannot be changed.',
  duplicateHint: 'Duplicate every selected part and its internal connections.',
  deleteHint: 'Delete every selected part and all of its connections.',
  duplicatingLocal: 'Duplicating selection. Copies are selected after the local project is saved.',
  deletingLocal: 'Deleting selection. Waiting for the local project to save.',
  duplicatingRoom: 'Duplicating selection. Copies are selected after the room confirms the change.',
  deletingRoom: 'Deleting selection. Waiting for the room to confirm the change.',
  duplicated: forms(
    'Duplicated {n} part. The room confirmed the change.',
    'Duplicated {n} parts. The room confirmed the change.',
  ),
  moveCancelled: 'Group move cancelled because a selected part or the simulation changed.',
  moveUnavailable: 'Group movement requires a connected editable room. Reset the simulation to edit.',
};
