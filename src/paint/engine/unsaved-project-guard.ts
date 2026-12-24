type GuardOptions = {
  getRevision: () => symbol;
  isOpacityDirty: () => boolean;
  hasOriginal: () => boolean;
  isRecoveryReady: () => boolean;
  isRecoveryCurrent: () => boolean;
  isRecoveryEnabled: () => boolean;
  hasPendingOpacity: () => boolean;
  settleOpacity: () => void;
  flushRecovery: () => Promise<boolean>;
  confirm: (message: string) => boolean;
};

export function createUnsavedProjectGuard(options: GuardOptions) {
  let savedRevision = options.getRevision();

  function hasUnsavedChanges() {
    return options.getRevision() !== savedRevision || options.isOpacityDirty();
  }

  function shouldWarnBeforeUnload() {
    if (!hasUnsavedChanges() && !options.hasOriginal()) return false;
    return !(options.isRecoveryReady() && options.isRecoveryCurrent() && !options.hasPendingOpacity());
  }

  function needsUnloadListener() {
    return hasUnsavedChanges() || (options.hasOriginal() && !options.isRecoveryCurrent());
  }

  function markSaved(revision = options.getRevision()) {
    savedRevision = revision;
  }

  async function confirmDiscard(message: string) {
    options.settleOpacity();
    if (options.hasOriginal() && options.isRecoveryReady() && options.isRecoveryEnabled()) {
      if (await options.flushRecovery()) return true;
      return options.confirm('Local autosave failed. ' + message);
    }
    return !hasUnsavedChanges() || options.confirm(message);
  }

  return { hasUnsavedChanges, shouldWarnBeforeUnload, needsUnloadListener, markSaved, confirmDiscard };
}
