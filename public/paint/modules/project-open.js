// Generated from src/paint/engine/project-open.ts. Do not edit directly.
export function createProjectOpener(ports) {
  const { session } = ports;
  return async function openProject(file, draftId = null) {
    if ((!file && !draftId) || ports.busy()) return false;
    const owner = session.beginLoad();
    if (!owner) return false;
    const generation = ports.generation();
    const current = () => generation === ports.generation() && !ports.busy();
    try {
      const loaded = await ports.load(file, draftId);
      if (!current() || !(await ports.confirmDiscard('Open project? Unsaved changes will be lost.'))) return false;
      if (!current()) return false;
      const { record, current: state, baseline, past, next } = loaded;
      ports.replaceDocument(state);
      session.adopt(baseline, record?.name || file?.name || 'Recovered artwork', draftId);
      ports.replaceHistory(past, next);
      if (draftId && record?.baseline) {
        ports.markRecovery(state, past, next);
        ports.recoveryStatus('Saved locally: ' + session.name + '. Original and undo/redo retained.');
      }
      ports.canReset(true);
      ports.markSaved();
      ports.refreshHistory();
      try {
        await ports.refreshRecent();
      } catch {
        ports.recoveryError();
      }
      ports.say(
        draftId
          ? record?.baseline
            ? 'Recent project opened with its edit history.'
            : 'Legacy draft opened. Its recovered state is the new original.'
          : 'Layered project opened.',
      );
      return true;
    } catch (error) {
      ports.say(error instanceof Error ? error.message : 'Could not open project.');
      if (draftId && ports.recentIsOpen()) throw error;
      return false;
    } finally {
      session.finishLoad(owner);
      ports.scheduleRecovery();
    }
  };
}
