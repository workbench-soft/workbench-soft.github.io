import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import { selectedBases, groupMoveAvailable } from './group-translation.ts';
import { selectionActionContext } from './selection-action-context.ts';
import { supportsArrangement } from './revision-sync.ts';
import { partSignature } from '../shared/machine-part-settings.ts';
import { arrangementCentre } from '../shared/machine-arrange-geometry.ts';
import { runBlocked } from './run-control-state.ts';
import { arrangeCopy } from './arrange-copy.ts';

export function arrangementContext(s: EditorState) {
  return JSON.stringify([selectionActionContext(s), s.revision?.editCapabilities, selectedBases(s).map(partSignature)]);
}

export function arrangementModel(s: EditorState, status?: SaveStatus) {
  const bases = selectedBases(s),
    count = bases.length,
    simulationPending = runBlocked(s),
    t = arrangeCopy();
  const reason = !s.connected
    ? t.reconnect
    : simulationPending
      ? t.waitRun
      : s.phase !== 'edit'
        ? t.resetRun
        : s.member?.role === 'viewer'
          ? t.viewOnly
          : !count
            ? t.select
            : !s.localSend && !supportsArrangement(s.revision)
              ? t.unsupported
              : !groupMoveAvailable(s)
                ? t.unavailable
                : !(s.localSend ? ['local-saved'] : ['saved', 'conflict', 'rejected']).includes(status ?? '')
                  ? t.waitEdit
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
