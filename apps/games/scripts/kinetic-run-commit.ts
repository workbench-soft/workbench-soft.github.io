import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunOperation } from '../src/shared/machine-run-control-command.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { runView, type RunWatch } from './kinetic-run-observer.ts';
import { chooseRunSpeed, runIdle } from './kinetic-run-support.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';

export async function runCommit(
  page: Page,
  watches: RunWatch[],
  op: RunOperation,
  winning = false,
  action?: () => Promise<unknown>,
) {
  await runIdle(page);
  const watch = watches[0],
    before = { ...runView(watch) },
    revision = watch.current!.rev;
  const start = watch.runCommands.length;
  const peers = watches.slice(1).map((peer) => peer.runCommands.length);
  if (op.t === 'speed') await chooseRunSpeed(page, op.speed);
  else {
    await closePanels(page);
    await (action ?? (() => page.locator('#step').click()))();
  }
  await until(() => watch.runCommands.length > start, 'A native action stages its run envelope');
  const command = watch.runCommands[start];
  assert.deepEqual(command, {
    t: 'run-command',
    v: 1,
    commandId: command.commandId,
    expectedRev: revision,
    expectedControlRev: before.controlRev,
    runId: before.runId ?? null,
    op,
  });
  await until(() => watch.runAcks.some((ack) => ack.commandId === command.commandId), 'The durable run ACK arrives');
  const ack = watch.runAcks.find((value) => value.commandId === command.commandId)!;
  assert.equal(ack.controlRev, before.controlRev + 1);
  assert.equal(ack.rev, revision + Number(winning));
  await until(
    () => watches.every((peer) => runView(peer).controlRev === ack.controlRev),
    'All peers cover the accepted control',
  );
  if (op.t === 'step') {
    assert.equal(ack.tick, before.tick + 1);
    await until(
      () => watches.every((peer) => runView(peer).tick === ack.tick),
      'All peers receive the exact stepped tick',
    );
  }
  await runIdle(page);
  assert.equal(watch.runCommands.length, start + 1, 'One native action sends one envelope');
  assert.deepEqual(
    watches.slice(1).map((peer) => peer.runCommands.length),
    peers,
    'Peers do not echo a run action',
  );
  return { before, after: runView(watch), command, ack };
}
