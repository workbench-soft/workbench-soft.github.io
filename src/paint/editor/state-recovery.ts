import type { createUnsavedProjectGuard } from '../engine/unsaved-project-guard.js';
import type { createAutosaveController } from '../engine/autosave-controller.js';
import type { DocumentSnapshot } from './types.js';
import type { RecoveryDatabase, RecoveryView, RecentPanel } from './recovery-types.js';

// Initialized in dependency order by the editor entry point.
class RecoveryState {
  recoveryId!: string;
  projectName!: string;
  originalState!: DocumentSnapshot | null;
  recoveryDb!: RecoveryDatabase | undefined;
  recoveryReady!: boolean;
  recoveryView!: RecoveryView;
  blendModes!: Set<string>;
  unsavedProject!: ReturnType<typeof createUnsavedProjectGuard>;
  hasUnsavedChanges!: () => boolean;
  confirmDiscard!: (message: string) => Promise<boolean>;
  recentPanel!: RecentPanel;
  refreshRecoveryDrafts!: () => Promise<number>;
  autosave!: ReturnType<typeof createAutosaveController<DocumentSnapshot, unknown>>;
  recoveryIsCurrent!: () => boolean;
  scheduleRecovery!: () => void;
  flushRecovery!: (force?: boolean) => Promise<boolean>;
  recoveryStartup!: Promise<void>;
}

export const recovery = new RecoveryState();
