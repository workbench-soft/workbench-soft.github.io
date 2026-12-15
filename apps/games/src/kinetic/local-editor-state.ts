import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { cancelPointers } from './pointer-edit.ts';
import { reconcileSelection, selectOnly } from './selection-state.ts';
import { applyLocalDraftSound } from './sound-local.ts';
import { fitMissionOnEntry } from './mission-entry-fit.ts';
import { selectWorkshopSoundtrack } from './soundtrack-control.ts';

export function applyLocalDraft(s: EditorState, draft: LocalDraft) {
  applyLocalDraftSound(s, draft);
  cancelPointers(s);
  const { design, level } = draft.backup;
  const changedLevel = s.level !== level;
  s.design = structuredClone(design);
  s.level = level;
  if (changedLevel) selectWorkshopSoundtrack(level);
  s.revision = { rev: draft.revision, editProtocol: 0 };
  s.running = false;
  s.won = false;
  s.phase = 'edit';
  s.signals.clear();
  s.current.clear();
  s.targets.clear();
  for (const part of design.parts) {
    s.current.set(part.id, { ...part });
    s.targets.set(part.id, { ...part });
  }
  if (changedLevel) {
    selectOnly(s, '');
    s.placement = null;
  } else
    reconcileSelection(
      s,
      design.parts.map((part) => part.id),
    );
  if (!design.links.some((link) => link.id === s.selectedLink)) s.selectedLink = '';
  if (!design.parts.some((part) => part.id === s.firstLink)) s.firstLink = '';
  fitMissionOnEntry(s);
}
