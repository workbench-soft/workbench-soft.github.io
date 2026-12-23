import type { createUnsavedProjectGuard } from '../engine/unsaved-project-guard.js';
import type { createAutosaveController } from '../engine/autosave-controller.js';
import type { DocumentSnapshot } from './types.js';
import type { EditorRecoveryDatabase, RecoveryView, RecentPanel } from './recovery-types.js';

// Initialized in dependency order by the editor entry point.
class RecoveryState {
  declare recoveryId: string;
  declare projectName: string;
  // The record versions this tab last read or wrote, by project.
  declare seenVersions: Map<string, number>;
  declare originalState: DocumentSnapshot | null;
  declare recoveryDb: EditorRecoveryDatabase | undefined;
  declare recoveryReady: boolean;
  declare recoveryView: RecoveryView;
  declare blendModes: Set<string>;
  declare unsavedProject: ReturnType<typeof createUnsavedProjectGuard>;
  declare hasUnsavedChanges: () => boolean;
  declare confirmDiscard: (message: string) => Promise<boolean>;
  declare recentPanel: RecentPanel;
  declare refreshRecoveryDrafts: () => Promise<number>;
  declare autosave: ReturnType<typeof createAutosaveController<DocumentSnapshot, unknown>>;
  declare recoveryIsCurrent: () => boolean;
  declare scheduleRecovery: () => void;
  declare flushRecovery: (force?: boolean) => Promise<boolean>;
  declare recoveryStartup: Promise<void>;
}

export const recovery = new RecoveryState();
