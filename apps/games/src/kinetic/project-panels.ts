import { updateBlueprintBackups } from './blueprint-backup-ui.ts';
import { updateDiagnostics } from './diagnostics-ui.ts';
import { updateLocalDrafts } from './local-drafts-ui.ts';
import { updateProgressBackups } from './progress-backup-ui.ts';
import type { EditorState } from './state.ts';

/** Saved blueprints, local projects, progress files and diagnostics in the Project section, which starts closed. */
export function updateProjectPanels(s: EditorState) {
  updateBlueprintBackups(s);
  updateLocalDrafts(s);
  updateProgressBackups(s);
  updateDiagnostics(s);
}
