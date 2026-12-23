// Generated from src/paint/engine/project-opening.ts. Do not edit directly.
export async function openLayeredProject(file, draftId, ports) {
  if (ports.busy()) return;
  const generation = ports.generation();
  const currentGeneration = () => {
    if (generation === ports.generation()) return true;
    ports.say('Project opening cancelled because the document changed.');
    return false;
  };
  ports.setLoading(true);
  try {
    const { record, current, baseline, past, next, damaged } = await ports.load(file, draftId);
    if (!currentGeneration() || !(await ports.confirmDiscard('Open project? Unsaved changes will be lost.'))) return;
    if (!currentGeneration()) return;
    ports.reset(current.width, current.height);
    ports.restore(current);
    ports.setBaseline(baseline);
    ports.replaceHistory(past, next);
    const name = (record?.name || file?.name || 'Recovered artwork') + (damaged ? ' (2)' : '');
    ports.setName(name);
    if (draftId && !damaged) {
      ports.setDraftId(draftId);
      if (record?.baseline && ports.checkpoint(current, past, next)) {
        ports.status('Saved locally: ' + name + '. Original and undo/redo retained.', true);
      }
    }
    ports.enableReset();
    ports.markSaved();
    ports.refreshHistory();
    try {
      await ports.refreshRecent();
    } catch {
      ports.status('Project opened, but Recent could not refresh. Open Recent to retry.');
    }
    ports.say(
      draftId
        ? record?.baseline
          ? 'Recent project opened with its edit history.'
          : 'Legacy draft opened. Its recovered state is the new original.'
        : 'Layered project opened.',
    );
    if (damaged) ports.damagedNotice();
    return true;
  } catch (error) {
    const message = error && typeof error === 'object' && 'message' in error ? error.message : null;
    ports.say((typeof message === 'string' && message) || 'Could not open project.');
    if (draftId && ports.recentOpen()) throw error;
  } finally {
    ports.setLoading(false);
    ports.scheduleRecovery();
  }
}
