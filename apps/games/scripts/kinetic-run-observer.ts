import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunAck, RunCommand, RunControlView, RunReject } from '../src/shared/machine-run-control-command.ts';
import {
  emptyHistoryWatch,
  historyState,
  recordHistory,
  type HistorySnapshot,
  type HistoryWatch,
} from './kinetic-history-observer.ts';

export type RunSnapshot = HistorySnapshot & {
  runProtocol: number;
  runCapabilities: string[];
  transportCapabilities?: string[];
  runControl: RunControlView;
  roomCompleted: number;
};
export type RunFrame = {
  runId?: string;
  controlRev: number;
  tick: number;
  elapsedMs: number;
  frame: number;
  live: [string, number, number, number][];
};
export type RunWatch = HistoryWatch & {
  current?: { rev: number; view: RunControlView; frameStart: number };
  frames: RunFrame[];
  runCommands: RunCommand[];
  runAcks: RunAck[];
  runRejected: RunReject[];
  rawRun: string[];
};
export const emptyRunWatch = (): RunWatch => ({
  ...emptyHistoryWatch(),
  frames: [],
  runCommands: [],
  runAcks: [],
  runRejected: [],
  rawRun: [],
});

export function recordRun(watch: RunWatch, direction: 'sent' | 'received', payload: string | Buffer) {
  recordHistory(watch, direction, payload);
  const value = JSON.parse(String(payload));
  if (direction === 'sent') {
    if (value.t === 'run-command') watch.runCommands.push(value);
    if (['step', 'speed', 'run-step', 'run-speed'].includes(value.t)) watch.rawRun.push(value.t);
    return;
  }
  if (value.t === 'welcome') watch.current = undefined;
  if ((value.t === 'state' || value.t === 'run-state') && value.runControl)
    watch.current = { rev: value.rev, view: value.runControl, frameStart: watch.frames.length };
  if (value.t === 'frame') watch.frames.push(value);
  if (value.t === 'run-ack') watch.runAcks.push(value);
  if (value.t === 'run-reject') watch.runRejected.push(value);
}

export function watchRun(page: Page) {
  const watch = emptyRunWatch();
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => recordRun(watch, 'sent', payload));
    socket.on('framereceived', ({ payload }) => recordRun(watch, 'received', payload));
  });
  return watch;
}
export function runState(watch: RunWatch) {
  return historyState(watch) as RunSnapshot;
}
export function runView(watch: RunWatch): RunControlView {
  assert.ok(watch.current, 'The observer received authoritative run controls');
  const { view, frameStart } = watch.current;
  const frame = watch.frames
    .slice(frameStart)
    .findLast((entry) => entry.runId === view.runId && entry.controlRev === view.controlRev && entry.tick >= view.tick);
  return frame ? { ...view, tick: frame.tick, elapsedMs: frame.elapsedMs } : view;
}
