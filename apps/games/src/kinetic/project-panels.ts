import { updateBlueprintBackups } from './blueprint-backup-ui.ts';
import { updateDiagnostics } from './diagnostics-ui.ts';
import { updateInspection } from './inspection-ui.ts';
import { updateLocalDrafts } from './local-drafts-ui.ts';
import { updateProgressBackups } from './progress-backup-ui.ts';
import type { EditorState } from './state.ts';

/** Panels in inspector sections that start closed: live inspection, and the project files with diagnostics. */
export function updateProjectPanels(s: EditorState) {
  updateInspection(s);
  updateBlueprintBackups(s);
  updateLocalDrafts(s);
  updateProgressBackups(s);
  updateDiagnostics(s);
}
