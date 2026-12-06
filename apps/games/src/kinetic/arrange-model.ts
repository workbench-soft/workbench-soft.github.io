import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { selectedBases, groupMoveAvailable } from './group-translation.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { supportsArrangement } from './revision-sync.ts';
import { partSignature } from '../shared/machine-part-settings.ts';
import { arrangementCentre } from '../shared/machine-arrange-geometry.ts';
import { runBlocked } from './run-control-state.ts';

export function arrangementContext(s: EditorState) {
  return JSON.stringify([selectionActionContext(s), s.revision?.editCapabilities, selectedBases(s).map(partSignature)]);
}

export function arrangementModel(s: EditorState, status?: SaveStatus) {
  const bases = selectedBases(s),
    count = bases.length,
    simulationPending = runBlocked(s);
  const reason = !s.connected
    ? 'Reconnect before arranging parts.'
    : simulationPending
      ? 'Wait for the saved simulation action before arranging parts.'
      : s.phase !== 'edit'
        ? 'Reset the simulation before arranging parts.'
        : s.member?.role === 'viewer'
          ? 'View-only members cannot arrange parts.'
          : !count
            ? 'Select editable parts to arrange.'
            : !s.localSend && !supportsArrangement(s.revision)
              ? 'Arrangement tools are unavailable in this room. Reconnect to check support.'
              : !groupMoveAvailable(s)
                ? 'Arrangement is unavailable for this selection.'
                : !(s.localSend ? ['local-saved'] : ['saved', 'conflict', 'rejected']).includes(status ?? '')
                  ? 'Wait for the saved edit before arranging parts.'
                  : '';
  return {
    count,
    reason,
    pending:
      s.connected && (simulationPending || status === 'saving' || status === 'waiting' || status === 'local-saving'),
    centre: arrangementCentre(bases),
    rotate: !reason,
    align: !reason && count >= 2,
    distribute: !reason && count >= 3,
  };
}
export type ArrangementModel = ReturnType<typeof arrangementModel>;
