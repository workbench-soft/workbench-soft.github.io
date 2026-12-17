import type { EditorState } from './state.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { inspector } from './inspector.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { LocalDraftController } from './local-editor-controller.ts';
import { localProjectsChanged, setLocalController } from './local-edit-session.ts';
import { applyLocalDraftReady } from './mission-data-gate.ts';
import { rememberDraft } from './local-route.ts';
import { emitEditSettlement } from './edit-settlement.ts';
import { settleLocalGroupCopies } from './local-group-result.ts';
import { localEditorSender } from './local-editor-send.ts';
import { consumeFallbackNotice } from './room-offline-fallback.ts';
import { onAppForeground } from './app-lifecycle.ts';
import { localProjectCopy } from './local-project-copy.ts';
import { localStatus } from './local-status.ts';
import { finishMissionReset } from './mission-reset-view.ts';

export async function startLocalEditor(s: EditorState, id?: string) {
  localStatus(localProjectCopy().opening);
  try {
    if (!id) throw new Error('Invalid local project address.');
    const db = await openLocalDrafts();
    let draft: LocalDraft | undefined;
    try {
      draft = await db.read(id);
    } finally {
      db.close();
    }
    if (!draft) throw new Error('Local project not found.');
    await attachLocalEditor(s, draft);
    rememberDraft(draft.id);
    const offline = consumeFallbackNotice(draft.id);
    if (offline) updateFeedback('notice', offline);
  } catch {
    s.connected = false;
    s.sound.sync(false, false);
    showSaveStatus(s, 'local-unavailable');
    updateFeedback('status', localProjectCopy().unavailable);
    updateFeedback('notice', localProjectCopy().chooseAnother);
    inspector(s);
  }
}
async function attachLocalEditor(s: EditorState, initial: LocalDraft) {
  const { createLocalSimulation } = await import('./local-simulation.ts');
  const simulation = createLocalSimulation(s);
  let ready = false;
  const apply = async (draft: LocalDraft) => {
    ready = false;
    await applyLocalDraftReady(s, draft);
    await simulation.reset(draft);
    ready = true;
    updateGoalProgress(s, s.goalProgress);
    inspector(s);
  };
  const controller = new LocalDraftController(initial, openLocalDrafts, {
    apply,
    committed: (draft, command) => {
      if (command.t === 'reset-mission') finishMissionReset(s);
      if (settleLocalGroupCopies(s, draft, command)) inspector(s);
    },
    status: (status) => showSaveStatus(s, status),
    notice: (message) => updateFeedback('notice', message),
    changed: localProjectsChanged,
    settled: (edit, accepted) => emitEditSettlement(s, edit, accepted),
  });
  setLocalController(s, controller);
  s.localSend = localEditorSender(s, controller, simulation, () => ready);
  updateFeedback('notice', localProjectCopy().stayOnDevice);
  s.connected = true;
  try {
    await apply(initial);
  } catch (error) {
    simulation.dispose();
    s.localSend = undefined;
    throw error;
  }
  inspector(s);
  const refresh = () =>
    void controller.refresh().catch(() => {
      showSaveStatus(s, 'local-unavailable');
      updateFeedback('notice', localProjectCopy().refreshFailed);
    });
  window.addEventListener('focus', refresh);
  onAppForeground(refresh);
  window.addEventListener('kinetic-local-projects-updated', refresh);
  window.addEventListener('pagehide', () => simulation.dispose(), { once: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload();
  });
  window.addEventListener('beforeunload', (event) => {
    if (!controller.blocked && !simulation.blocked) return;
    event.preventDefault();
    event.returnValue = '';
  });
  localStatus(localProjectCopy().status);
  showSaveStatus(s, 'local-saved');
}
