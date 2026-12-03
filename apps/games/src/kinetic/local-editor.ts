import type { EditorState } from './state.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { Command } from '../shared/machine-commands.ts';
import { inspector } from './inspector.ts';
import { updateFeedback } from './feedback-ui.ts';
import { updateGoalProgress } from './goal-progress.ts';
import { showSaveStatus } from './save-status-ui.ts';

export async function startLocalEditor(s: EditorState, id?: string) {
  updateFeedback('status', 'Opening local draft…');
  updateFeedback('people', 'Local only');
  try {
    const db = await openLocalDrafts();
    try {
      const draft = id ? await db.read(id) : undefined;
      if (!draft) throw new Error('Local draft not found.');
      attachLocalEditor(s, draft);
    } finally {
      db.close();
    }
  } catch {
    showSaveStatus(s, 'error');
    updateFeedback('status', 'Local draft unavailable');
    updateFeedback('notice', 'Choose another local draft. No online room was opened.');
  }
}

function applyDraft(s: EditorState, draft: LocalDraft) {
  const { design, level } = draft.backup;
  s.design = structuredClone(design);
  s.level = level;
  s.revision = { rev: draft.revision, editProtocol: 0 };
  s.running = false;
  s.won = false;
  s.phase = 'edit';
  s.drag = null;
  s.current.clear();
  s.targets.clear();
  for (const p of design.parts) {
    s.current.set(p.id, { ...p });
    s.targets.set(p.id, { ...p });
  }
  if (!design.parts.some((p) => p.id === s.selected)) s.selected = '';
  if (!design.links.some((p) => p.id === s.selectedLink)) s.selectedLink = '';
  if (!design.parts.some((p) => p.id === s.firstLink)) s.firstLink = '';
  updateGoalProgress(s);
  inspector(s);
}

function attachLocalEditor(s: EditorState, initial: LocalDraft) {
  let draft = initial;
  let busy = false;
  s.connected = true;
  s.localSend = (value) => {
    const command = value as Command;
    if (command.t === 'cursor') return true;
    if (busy) {
      updateFeedback('notice', 'Saving local edit. Try again when saved.');
      return false;
    }
    busy = true;
    showSaveStatus(s, 'local-saving');
    void (async () => {
      try {
        const db = await openLocalDrafts();
        try {
          const outcome = await db.edit(draft.id, draft.revision, command);
          if (outcome.kind === 'missing') throw new Error('Local draft was removed.');
          draft = outcome.draft;
          applyDraft(s, draft);
          showSaveStatus(s, 'local-saved');
          if (outcome.kind !== 'saved') updateFeedback('notice', 'Edit not saved: draft changed or command invalid.');
        } finally {
          db.close();
        }
      } catch {
        applyDraft(s, draft);
        showSaveStatus(s, 'error');
        updateFeedback('notice', 'Local save failed. Previous saved design retained.');
      } finally {
        busy = false;
      }
    })();
    return true;
  };
  applyDraft(s, draft);
  updateFeedback('status', 'Local draft');
  updateFeedback('people', 'Local only');
  updateFeedback('notice', 'Local editing only. Publish a private copy to run the simulation.');
  showSaveStatus(s, 'local-saved');
}
