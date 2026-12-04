import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint, Part } from '../src/shared/machine.ts';
import { until } from './kinetic-smoke-helpers.ts';

export type GroupSnapshot = { t: 'state'; rev: number; design: Blueprint; editCapabilities?: string[] };
type Edit = { t: string; bases?: Part[]; dx?: number; dy?: number };
type Command = { t: string; v?: number; commandId?: string; expectedRev?: number; edit?: Edit };
export type GroupWatch = { states: GroupSnapshot[]; edits: Command[]; rejected: unknown[]; acknowledgements: string[] };
const mutations = new Set(['put', 'edit', 'delete', 'disconnect', 'unlink', 'link', 'translate-parts']);
const byId = (parts: Part[]) => parts.toSorted((a, b) => a.id.localeCompare(b.id));

export function recordGroup(watch: GroupWatch, direction: 'sent' | 'received', payload: string | Buffer) {
  const value = JSON.parse(String(payload));
  if (direction === 'sent' && mutations.has(value.edit?.t ?? value.t)) watch.edits.push(value);
  if (direction === 'received' && value.t === 'state') watch.states.push(value);
  if (direction === 'received' && value.t === 'edit-reject') watch.rejected.push(value);
  if (direction === 'received' && value.t === 'edit-ack') watch.acknowledgements.push(value.commandId);
}

export function watchGroup(page: Page): GroupWatch {
  const watch: GroupWatch = { states: [], edits: [], rejected: [], acknowledgements: [] };
  page.on('websocket', (socket) => {
    socket.on('framesent', ({ payload }) => recordGroup(watch, 'sent', payload));
    socket.on('framereceived', ({ payload }) => recordGroup(watch, 'received', payload));
  });
  return watch;
}

export function latest(watch: GroupWatch) {
  const state = watch.states.at(-1);
  assert.ok(state, 'The observer received an authoritative state on the initial socket');
  return state;
}

export async function peersAgree(watches: GroupWatch[]) {
  await until(() => watches.every((watch) => latest(watch).rev === latest(watches[0]).rev), 'Peers share one revision');
  for (const watch of watches) assert.deepEqual(latest(watch).design, latest(watches[0]).design);
}

export async function atomicTranslation(
  watches: GroupWatch[],
  ids: string[],
  action: () => Promise<void>,
  delta?: { dx: number; dy: number },
) {
  await peersAgree(watches);
  const before = latest(watches[0]);
  const starts = watches.map((watch) => ({ states: watch.states.length, edits: watch.edits.length }));
  await action();
  await until(
    () => watches.every((watch) => latest(watch).rev === before.rev + 1),
    'One atomic group revision reaches both peers',
  );
  const commands = watches[0].edits.slice(starts[0].edits);
  assert.equal(commands.length, 1, 'The gesture sends exactly one durable edit');
  const command = commands[0];
  assert.equal(command.t, 'edit-command');
  assert.equal(command.v, 1);
  assert.ok(command.commandId);
  assert.equal(command.expectedRev, before.rev);
  assert.equal(command.edit?.t, 'translate-parts');
  const { dx, dy, bases } = command.edit;
  assert.ok(typeof dx === 'number' && typeof dy === 'number' && bases);
  assert.ok(Math.hypot(dx, dy) > 0, 'The group actually moves');
  if (delta) {
    assert.ok(Math.abs(dx - delta.dx) < 0.01, `Expected dx ${delta.dx}, received ${dx}`);
    assert.ok(Math.abs(dy - delta.dy) < 0.01, `Expected dy ${delta.dy}, received ${dy}`);
  }
  assert.deepEqual(byId(bases), byId(before.design.parts.filter((part) => ids.includes(part.id))));
  const expected = {
    ...before.design,
    parts: before.design.parts.map((part) =>
      ids.includes(part.id) ? { ...part, x: part.x + dx, y: part.y + dy } : part,
    ),
  };
  assertGroupStates(
    before,
    expected,
    watches,
    starts.map((start) => start.states),
  );
  for (const [index, watch] of watches.entries())
    if (index) assert.equal(watch.edits.length, starts[index].edits, 'The peer sends no echo edit');
  await until(() => watches[0].acknowledgements.includes(command.commandId!), 'The durable group receipt arrives');
}

export function assertGroupStates(before: GroupSnapshot, expected: Blueprint, watches: GroupWatch[], starts: number[]) {
  for (const [index, watch] of watches.entries()) {
    for (const state of watch.states.slice(starts[index])) {
      assert.ok(state.rev === before.rev || state.rev === before.rev + 1, 'No intermediate group revision');
      assert.deepEqual(
        state.design,
        state.rev === before.rev ? before.design : expected,
        'Every snapshot is entirely old or entirely new',
      );
    }
    assert.deepEqual(latest(watch).design, expected, 'Links, untouched parts, settings and angles are preserved');
  }
}
