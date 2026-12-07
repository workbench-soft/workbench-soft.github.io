import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { runState, runView, type RunWatch } from './kinetic-run-observer.ts';
import type { RunFaults } from './kinetic-run-fault-route.ts';
import { runIdle, runReady } from './kinetic-run-support.ts';
import { runPending } from './kinetic-run-storage-support.ts';

export async function runPoseCoverage(page: Page, watch: RunWatch, faults: RunFaults) {
  await runIdle(page);
  const tick = runView(watch).tick,
    start = watch.runCommands.length;
  faults.holdPose = true;
  await page.locator('#step').click();
  await until(
    () => !!faults.pose && watch.runAcks.some((ack) => ack.commandId === watch.runCommands[start]?.commandId),
    'The ACK arrives while its paused pose is withheld',
  );
  const command = watch.runCommands[start];
  assert.equal(await page.locator('#step').isDisabled(), true);
  assert.deepEqual(
    (await runPending(page)).map((row) => row.command),
    [command],
    'An ACK alone cannot erase the pending Step',
  );
  faults.holdPose = false;
  faults.pose!.release();
  await runIdle(page);
  assert.equal(runView(watch).tick, tick + 1);
  assert.deepEqual(await runPending(page), []);
}
export async function runReplaySmoke(page: Page, watches: RunWatch[], faults: RunFaults) {
  await runIdle(page);
  const before = runView(watches[0]),
    revision = watches[0].current!.rev;
  faults.dropAck = true;
  faults.dropped = false;
  faults.original = undefined;
  await page.locator('#step').click();
  await until(
    () => faults.dropped && watches.every((watch) => runView(watch).tick === before.tick + 1),
    'Step commits once while its acknowledgement is lost',
  );
  const original = faults.original!;
  assert.deepEqual(
    (await runPending(page)).map((row) => row.command),
    [original],
  );
  await page.reload();
  await connected(page);
  await until(() => runState(watches[0]).runCapabilities.length === 0, 'Capability loss is observed on reload');
  assert.equal(await page.locator('#step').isDisabled(), true);
  await page.waitForTimeout(200);
  assert.equal(watches[0].runCommands.filter((command) => command.commandId === original.commandId).length, 1);
  faults.unsupported = false;
  faults.dropAck = false;
  await page.reload();
  await runReady(page, watches[0]);
  await until(
    () => watches[0].runAcks.some((ack) => ack.commandId === original.commandId),
    'Reload recovers the original receipt',
  );
  const replay = watches[0].runCommands.filter((command) => command.commandId === original.commandId);
  assert.ok(replay.length >= 2);
  for (const command of replay)
    assert.deepEqual(command, original, 'Replay keeps the immutable command, cursor and run ID');
  assert.equal(runView(watches[0]).tick, before.tick + 1, 'Receipt replay never steps twice');
  assert.equal(runView(watches[0]).controlRev, before.controlRev + 1);
  assert.equal(watches[0].current!.rev, revision);
  assert.deepEqual(await runPending(page), []);
}
