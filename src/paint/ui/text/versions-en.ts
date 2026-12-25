export const en = {
  current: 'Current version {0}.',
  help: 'All changes must be confirmed by the server before saving a checkpoint or restoring artwork. Only the previous server version is retained; save an export for a lasting backup.',
  openHelp:
    'Opening a previous version leaves the live project and opens a read-only copy for export. Reopen the current artwork from Saved shared projects after leaving the copy.',
  checkpoint: 'Save a checkpoint',
  checkpointConfirm: 'Save checkpoint and reset undo history',
  checkpointHelp:
    'A checkpoint keeps the current pixels and editable objects while starting a new shared version. It clears shared undo history and other participants must reopen the project.',
  refresh: 'Refresh previous version',
  loading: 'Loading previous version…',
  none: 'No previous server version is available.',
  beforeResize: 'Version {0}: Before resize',
  beforeCheckpoint: 'Version {0}: Before checkpoint',
  beforeRestore: 'Version {0}: Before restore',
  version: 'Version {0}',
  size: '{0} × {1} pixels. Layers: {2}.',
  expires: 'Server recovery copy expires {0}.',
  open: 'Open previous version for export',
  restore: 'Restore this version',
  restoreConfirm: 'Replace shared artwork',
  restoreHelp:
    'Restoring replaces the current shared artwork and clears shared undo history. Other participants must reopen the new version. Export any pending changes first.',
  delete: 'Delete server recovery copy',
  deleteConfirm: 'Permanently delete this server copy',
  deleteHelp:
    'This permanently deletes this previous version from the service. Export it first. Current artwork and local recovery copies remain available.',
  draftView: 'Saved replacement draft · View only',
  versionView: 'Version {0} · View only',
  draftHelp:
    'This is the saved local replacement candidate, not the current server artwork. Drawing and changes are disabled.',
  versionHelp: 'This historical copy is available for this viewing session only. Drawing and changes are disabled.',
  draftKeep:
    'Export this copy to keep it. After leaving, use Saved shared projects to reconcile the exact saved request.',
  versionKeep: 'Export this copy to keep it. After leaving, reopen the current artwork from Saved shared projects.',
  draftResize: 'A completed resize replacement is saved separately from the original artwork.',
  draftCheckpoint: 'A completed checkpoint replacement is saved separately from the original artwork.',
  draftRestore: 'A completed restore replacement is saved separately from the original artwork.',
  acknowledged: 'The service acknowledged this replacement. Reconnect to finish opening the new version.',
  rejected:
    'The service confirmed this request was not accepted. Export it before discarding. You can reconnect to the current project after discarding.',
  unconfirmed:
    'The service outcome is unconfirmed. Export the draft or reconcile the exact request before removing it.',
  blocked: 'This draft cannot be submitted. Export it before discarding it.',
  openDraft: 'Open replacement draft for export',
  retry: 'Retry saved replacement',
  retryConfirm: 'Submit saved replacement',
  retryHelp:
    'This retries the exact saved replacement. If it was already accepted, the service returns that result. Otherwise it replaces shared artwork and resets shared undo history only if the original version is still current.',
  discard: 'Discard replacement draft',
  discardConfirm: 'Delete only this replacement draft',
  discardRejected:
    'Delete only the rejected replacement request. Export both copies first if needed. Your cached server artwork stays available; reconnect to open the current artwork.',
  discardHelp:
    'This deletes the saved replacement draft from this device. Export it first. The original saved artwork and its pending changes are kept.',
  savedHelp:
    'Opening a cached copy is read only and sends no artwork to the service. Reconnecting checks your access and can send pending changes.',
  refreshSaved: 'Refresh saved projects',
  loadingSaved: 'Loading saved shared projects…',
  noSaved: 'No shared projects are saved on this device.',
  access: 'Access changed. Open a cached copy to preserve your artwork before joining another session.',
  commit: 'Some changes were rejected by the service. Open a cached copy to preserve them.',
  network: 'The service was unreachable. You can reconnect or open the cached artwork.',
  storage: 'Local storage reported a problem. Export a copy of the available artwork.',
  generation:
    'The shared project moved to a newer version after a resize or restore. This saved copy and its pending changes are kept separately for export.',
  savedVersion: 'Saved version {0}; current version {1}.',
  openOriginal: 'Open original copy for export',
  openCached: 'Open cached copy for export',
  retryChanges: 'Reconnect and retry changes',
  reconnect: 'Reconnect to project',
  openCurrent: 'Open current shared project',
  openCurrentConfirm: 'Open current version',
  openCurrentHelp:
    'This opens the latest server artwork in a separate local session. This saved copy, pending changes and any replacement draft stay available for export. Those changes will not be sent.',
  forget: 'Forget local shared project',
  forgetConfirm: 'Delete local copy and pending changes',
  forgetHelp:
    'This deletes the saved local copy, pending changes and any replacement draft from this device. Export copies first. The server project is unaffected.',
};

export type VersionsCopy = Record<keyof typeof en, string>;
