import type { EditorState } from './state.ts';
import type { SaveStatus } from './save-status.ts';
import type { RunClientState } from './run-control-state.ts';

type State = Pick<EditorState, 'connected' | 'member' | 'localSend' | 'phase'>;
export function runControlModel(s: State, run: RunClientState, saved?: SaveStatus, issue?: string) {
  const readOnly = !s.localSend && (!s.member || s.member.role === 'viewer');
  const reason = !s.connected
    ? 'Reconnect before controlling the simulation.'
    : readOnly
      ? 'An editor role is required to control the simulation.'
      : run.status === 'error'
        ? (run.message ?? 'Reload to recover simulation storage.')
        : run.status === 'unsupported' && run.restriction
          ? run.restriction
          : !['saved', 'conflict', 'rejected', 'local-saved'].includes(saved ?? '')
            ? 'Wait for the design to finish saving.'
            : ['loading', 'saving', 'pending', 'offline'].includes(run.status)
              ? 'Waiting for the saved simulation action to be confirmed.'
              : '';
  const unavailable =
    !run.view || !run.capabilities.length
      ? 'Step and speed are unavailable in this room. Reconnect to check support.'
      : '';
  const terminal = s.phase === 'victory' || s.phase === 'timeout' ? 'Reset the simulation to start another run.' : '';
  const stepReason =
    reason ||
    unavailable ||
    terminal ||
    (s.phase === 'running' ? 'Pause the simulation before stepping.' : issue) ||
    '';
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
