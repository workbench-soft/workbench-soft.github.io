export const en = {
  connection: 'The shared service could not be reached. Export a project copy to keep your work.',
  storage: 'Local shared-project storage is unavailable. Export a project copy before leaving.',
  access: 'Shared editing permission has changed. Export a project copy to keep unconfirmed changes.',
  conflict: 'The shared document changed in a way this editor cannot apply. Editing is paused. Export a copy.',
  projection: 'Shared changes could not be displayed. Editing is paused. Export a copy before leaving.',
  commit: 'An edit could not be shared. Editing is paused. Export a project copy before leaving.',
  rejectedDraft:
    'The server rejected a change after another edit. Your original draft is saved locally. Leave, then open its cached copy from Saved shared projects to export or discard it. This view shows the current server artwork.',
  rejectedCopy:
    'This read-only recovery copy contains the rejected change. Export it before discarding. The server artwork is unaffected.',
  paused: 'Shared editing is paused. Export your work or leave and rejoin.',
  wait: 'Wait for shared changes to finish saving before this action.',
  viewOnly: 'View-only shared project.',
  unlockDelete: 'Unlock the layer before deleting it.',
  unlockChange: 'Unlock the layer before changing it.',
  finishFirst: 'Finish the current edit before changing shared layers.',
  tooMany: 'This shared project keeps too many deleted layers. Save a checkpoint, then try again.',
  rejectedFirst: 'Export or discard the rejected change from Saved shared projects first.',
  toolOff: 'This tool is unavailable in the current shared room or connection state.',
  notYet: 'This action is not available in this shared project yet.',
  readOnly: 'This shared recovery copy is read only.',
  lastLayer: 'Cannot remove the last shared layer.',
  broken: 'The shared change could not be applied. Try again.',
  saveFirst: 'Save your local project before joining. Its recovery checkpoint could not be saved.',
  exportFailed: 'Could not export the shared project.',
};

export type FaultCopy = Record<keyof typeof en, string>;
