import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { HistoryView } from '../src/shared/machine-history-command.ts';
import { until } from './kinetic-smoke-helpers.ts';

export type HistorySnapshot = {
  t: 'state';
  rev: number;
  level: number;
  phase: string;
  runId?: string;
  design: Blueprint;
  editCapabilities?: string[];
  history?: HistoryView;
};
export type HistoryCommand = { t: string; v?: number; commandId?: string; expectedRev?: number; edit?: Command };
export type HistoryWatch = {
  states: HistorySnapshot[];
  commands: HistoryCommand[];
  acknowledgements: string[];
  rejected: { t: 'edit-reject'; commandId: string; reason: string; rev: number }[];
  actors: string[];
};
export const emptyHistoryWatch = (): HistoryWatch => ({
  states: [],
  commands: [],
  acknowledgements: [],
  rejected: [],
  actors: [],
});

export function recordHistory(watch: HistoryWatch, direction: 'sent' | 'received', payload: string | Buffer) {
  const value = JSON.parse(String(payload));
  if (
    direction === 'sent' &&
    ['edit-command', 'history-undo', 'history-redo', 'delete-parts', 'insert-fragment'].includes(value.t)
  )
    watch.commands.push(value);
  if (direction !== 'received') return;
  if (value.t === 'state') watch.states.push(value);
  if (value.t === 'edit-ack') watch.acknowledgements.push(value.commandId);
  if (value.t === 'edit-reject') watch.rejected.push(value);
  if (value.t === 'welcome' && value.member?.participantId) watch.actors.push(value.member.participantId);
}

export function watchHistory(page: Page) {
  const watch = emptyHistoryWatch();
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => recordHistory(watch, 'sent', payload));
    socket.on('framereceived', ({ payload }) => recordHistory(watch, 'received', payload));
  });
  return watch;
}

export function historyState(watch: HistoryWatch) {
  const state = watch.states.at(-1);
  assert.ok(state, 'An initial-socket observer received authoritative state');
  return state;
}

export function historyView(watch: HistoryWatch) {
  const view = historyState(watch).history;
  assert.ok(view, 'Authenticated state includes personalized history');
  assert.equal(view.actorId, watch.actors.at(-1), 'History belongs only to this authenticated participant');
  return view;
}

export async function historyPeers(watches: HistoryWatch[]) {
  await until(
    () => watches.every((watch) => historyState(watch).rev === historyState(watches[0]).rev),
    'Peers agree on the authoritative revision',
  );
  for (const watch of watches) assert.deepEqual(historyState(watch).design, historyState(watches[0]).design);
}

export function historyAtomic(before: HistorySnapshot, expected: Blueprint, watches: HistoryWatch[], starts: number[]) {
  for (const [index, watch] of watches.entries()) {
    for (const state of watch.states.slice(starts[index])) {
      assert.ok(state.rev === before.rev || state.rev === before.rev + 1, 'History has no intermediate revision');
      assert.deepEqual(
        state.design,
        state.rev === before.rev ? before.design : expected,
        'Every history snapshot is entirely old or entirely new',
      );
    }
    assert.deepEqual(historyState(watch).design, expected, 'Part/link identities, ordering and peer edits agree');
  }
}
