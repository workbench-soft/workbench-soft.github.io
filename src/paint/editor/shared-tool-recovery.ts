import { input } from './state-input.js';
import { shared } from './state-shared.js';
import { choose } from './tool-palette.js';
import { syncTemporaryTool } from './temporary-tools.js';
import { refreshModifierHints } from './pointer-modifiers.js';

let reconciling = false;

export function reconcileSharedTool(announceTemporary = false): boolean {
  if (reconciling || shared.sharedHold || shared.sharedDocumentEdits?.starting || shared.sharedDocumentEdits?.pending)
    return false;
  reconciling = true;
  try {
    if (shared.sharedEditor?.active && !shared.sharedEditor.access(input.tool).allowed) {
      // Ownership survives a busy pointer or touch session until Hand can be
      // selected. Automatic recovery must preserve the operation's feedback.
      if (!choose('hand', true, false)) return false;
      input.altHeld = false;
      input.altReturnTool = null;
      refreshModifierHints();
      return true;
    }
    return syncTemporaryTool(announceTemporary);
  } finally {
    reconciling = false;
  }
}
