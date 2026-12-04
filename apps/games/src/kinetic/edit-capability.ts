import { HISTORY_CAPABILITY, isHistoryType } from '../shared/machine-history-command.ts';

// Recognize the operation even when its payload is invalid; it must never
// escape through a legacy transport while a capability is unavailable.
export function editCapability(edit: object): string | undefined {
  if (!('t' in edit)) return;
  if (edit.t === 'translate-parts') return 'translate-parts';
  if (isHistoryType(edit.t)) return HISTORY_CAPABILITY;
}
