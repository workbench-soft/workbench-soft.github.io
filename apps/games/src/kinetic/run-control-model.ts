import { runTextCopy } from './run-text-copy.ts';
import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import type { RunClientState } from './run-control-state.ts';

type State = Pick<EditorState, 'connected' | 'member' | 'localSend' | 'phase'>;
export function runControlModel(s: State, run: RunClientState, saved?: SaveStatus, issue?: string) {
  const copy = runTextCopy();
  const readOnly = !s.localSend && (!s.member || s.member.role === 'viewer');
  const reason = !s.connected
    ? copy.reconnect
    : readOnly
      ? copy.editorRole
      : run.status === 'error'
        ? (run.message ?? copy.reloadStorage)
        : run.status === 'unsupported' && run.restriction
          ? run.restriction
          : !['saved', 'conflict', 'rejected', 'local-saved'].includes(saved ?? '')
            ? copy.waitDesign
            : ['loading', 'saving', 'pending', 'offline'].includes(run.status)
              ? copy.waitAction
              : '';
  const unavailable = !run.view || !run.capabilities.length ? copy.noStepSpeed : '';
  const terminal = s.phase === 'victory' || s.phase === 'timeout' ? copy.resetToRun : '';
  const stepReason = reason || unavailable || terminal || (s.phase === 'running' ? copy.pauseToStep : issue) || '';
  const speedReason = reason || unavailable || terminal;
  return {
    reason,
    stepReason,
    speedReason,
    step: !stepReason && run.capabilities.includes('step'),
    speed: !speedReason && run.capabilities.includes('speed'),
    value: run.view?.speed ?? 1,
    tick: run.view?.tick ?? 0,
    elapsedMs: run.view?.elapsedMs ?? 0,
    pending: s.connected && !readOnly && ['loading', 'saving', 'pending'].includes(run.status),
    message: run.message,
  };
}
