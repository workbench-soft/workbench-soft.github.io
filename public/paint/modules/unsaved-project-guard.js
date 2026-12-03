/**
 * @typedef {{
 *   getRevision: () => symbol,
 *   isOpacityDirty: () => boolean,
 *   hasOriginal: () => boolean,
 *   isRecoveryReady: () => boolean,
 *   isRecoveryCurrent: () => boolean,
 *   isRecoveryEnabled: () => boolean,
 *   hasPendingOpacity: () => boolean,
 *   settleOpacity: () => void,
 *   flushRecovery: () => Promise<boolean>,
 *   confirm: (message: string) => boolean,
 *   setTitle: (title: string) => void,
 *   setSaveTitle: (title: string) => void,
 *   watchUnload: (listener: (event: BeforeUnloadEvent) => void) => void,
 *   unwatchUnload: (listener: (event: BeforeUnloadEvent) => void) => void,
 *   scheduleRecovery: () => void,
 * }} GuardOptions
 */

/** @param {GuardOptions} options */
export function createUnsavedProjectGuard(options) {
  let savedRevision = options.getRevision();

  function hasUnsavedChanges() {
    return options.getRevision() !== savedRevision || options.isOpacityDirty();
  }

  /** @param {BeforeUnloadEvent} event */
  function warnBeforeUnload(event) {
    if (!hasUnsavedChanges() && !options.hasOriginal()) return;
    if (options.isRecoveryReady() && options.isRecoveryCurrent() && !options.hasPendingOpacity()) return;
    event.preventDefault();
    event.returnValue = '';
  }

  function refreshDirtyState() {
    const dirty = hasUnsavedChanges();
    options.setTitle((dirty ? '* ' : '') + 'Paint — Workbench Soft');
    options.setSaveTitle(dirty ? 'Save unsaved editable project' : 'Save editable project');
    if (dirty || (options.hasOriginal() && !options.isRecoveryCurrent())) options.watchUnload(warnBeforeUnload);
    else options.unwatchUnload(warnBeforeUnload);
    options.scheduleRecovery();
  }

  function markSaved() {
    savedRevision = options.getRevision();
    refreshDirtyState();
  }

  /** @param {string} message */
  async function confirmDiscard(message) {
    options.settleOpacity();
    if (options.hasOriginal() && options.isRecoveryReady() && options.isRecoveryEnabled()) {
      if (await options.flushRecovery()) return true;
      return options.confirm('Local autosave failed. ' + message);
    }
    return !hasUnsavedChanges() || options.confirm(message);
  }

  return { hasUnsavedChanges, warnBeforeUnload, refreshDirtyState, markSaved, confirmDiscard };
}
