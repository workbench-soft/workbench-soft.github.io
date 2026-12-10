import { RUN_PROTOCOL, type RunControlView } from '../shared/machine-run-control-command.ts';
import { parseRunView } from './run-control-parse.ts';
import type { EditorState } from './state.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../shared/machine-checkpoint.ts';
import { runViewFollows } from './run-control-order.ts';
import { TRANSPORT_CAPABILITIES, TRANSPORT_PROTOCOL } from '../shared/machine-transport-command.ts';

export type RunPose = Pick<RunControlView, 'runId' | 'controlRev' | 'tick'>;
export type RunStatus = 'loading' | 'idle' | 'saving' | 'pending' | 'offline' | 'unsupported' | 'error';
export type RunClientState = {
  view?: RunControlView;
  capabilities: readonly string[];
  pose?: RunPose;
  frame?: number;
  status: RunStatus;
  message?: string;
  restriction?: string;
};
const states = new WeakMap<object, RunClientState>();
export function runClient(s: EditorState): RunClientState {
  let state = states.get(s);
  if (!state) states.set(s, (state = { capabilities: [], status: 'loading' }));
  return state;
}
export const runBlocked = (s: object) => !!states.get(s) && !['idle', 'unsupported'].includes(states.get(s)!.status);

export function applyRunView(s: EditorState, value: unknown, capabilities?: readonly string[], fullPose = false) {
  const state = runClient(s),
    view = parseRunView(value);
  if (!view) return false;
  if (state.view && s.connected && !runViewFollows(state.view, view)) return false;
  if (capabilities) state.capabilities = capabilities;
  if (state.view?.runId !== view.runId || state.view?.controlRev !== view.controlRev) state.frame = undefined;
  state.view = view;
  if (fullPose) state.pose = { runId: view.runId, controlRev: view.controlRev, tick: view.tick };
  return true;
}

export function applyRunSnapshot(
  s: EditorState,
  msg: {
    runProtocol?: number;
    runCapabilities?: readonly string[];
    runControl?: unknown;
    transportProtocol?: number;
    transportCapabilities?: readonly string[];
  },
) {
  const capabilities = msg.runProtocol === RUN_PROTOCOL ? [...(msg.runCapabilities ?? [])] : [];
  if (msg.transportProtocol === TRANSPORT_PROTOCOL && Array.isArray(msg.transportCapabilities))
    capabilities.push(...TRANSPORT_CAPABILITIES.filter((op) => msg.transportCapabilities!.includes(op)));
  const state = runClient(s);
  // A full snapshot restarts the frame sequence: the next frame continues from it.
  state.restriction = state.frame = undefined;
  if (msg.runProtocol !== RUN_PROTOCOL) {
    state.view = state.pose = state.frame = undefined;
    state.capabilities = [];
    return false;
  }
  return applyRunView(s, msg.runControl, capabilities, true);
}

export function runSnapshotFollows(s: EditorState, msg: { runProtocol?: number; runControl?: unknown }) {
  if (msg.runProtocol !== RUN_PROTOCOL) return true;
  const view = parseRunView(msg.runControl),
    previous = runClient(s).view;
  return !!view && (!s.connected || !previous || runViewFollows(previous, view));
}

export function acceptRunFrame(
  s: EditorState,
  msg: { runId?: string; controlRev?: number; tick?: number; frame?: number; elapsedMs?: number },
) {
  const state = runClient(s),
    view = state.view;
  if (!view) return !state.capabilities.length;
  if (msg.runId !== view.runId || msg.controlRev !== view.controlRev || !Number.isSafeInteger(msg.tick)) return false;
  if (
    msg.tick! < view.tick ||
    msg.tick! > MAX_RUN_TICKS ||
    !Number.isSafeInteger(msg.frame) ||
    (state.frame !== undefined && msg.frame! <= state.frame)
  )
    return false;
  const elapsedMs = msg.elapsedMs;
  if (
    elapsedMs !== undefined &&
    (!Number.isFinite(elapsedMs) || elapsedMs < view.elapsedMs || elapsedMs > RUN_BUDGET_MS)
  )
    return false;
  state.frame = msg.frame;
  state.view = { ...view, tick: msg.tick!, elapsedMs: elapsedMs ?? view.elapsedMs };
  state.pose = { runId: view.runId, controlRev: view.controlRev, tick: msg.tick! };
  return true;
}
