import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { runView, runState, type RunWatch } from './kinetic-run-observer.ts';
import { chooseRunSpeed, runIdle } from './kinetic-run-support.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { placedAction, previewKind, placementShot } from './kinetic-placement-preview-support.ts';
import type { PlacementHold } from './kinetic-placement-preview-route.ts';

export async function placementRunPendingSmoke(page: Page, watches: RunWatch[], hold: PlacementHold) {
  await previewKind(page, 'ramp', '35');
  const before = runState(watches[0]),
    count = watches[0].commands.length;
  hold.runEnabled = true;
  await chooseRunSpeed(page, 2);
  await until(() => !!hold.runHeld, 'The actual speed envelope is held before server admission');
  const command = hold.runHeld!.command;
  assert.deepEqual(command.op, { t: 'speed', speed: 2 });
  assert.equal(command.expectedRev, before.rev);
  assert.equal(await page.locator('#place-center').isDisabled(), true);
  assert.match((await page.locator('#placement-status').textContent()) ?? '', /pending simulation action/);
  await page.locator('#board').press('Enter');
  await paint(page);
  assert.equal(watches[0].commands.length, count, 'A pending run command cannot enqueue a placement');
  await page.locator('#placement-angle').fill('55');
  await placementShot(page, 'run-pending');
  hold.runHeld!.release();
  await until(
    () => watches[0].runAcks.some((ack) => ack.commandId === command.commandId),
    'The actual speed receipt arrives',
  );
  const ack = watches[0].runAcks.find((value) => value.commandId === command.commandId)!;
  await until(
    () => watches.every((watch) => runView(watch).controlRev === ack.controlRev),
    'Both peers cover the accepted speed',
  );
  await runIdle(page);
  await page.locator('#place-center:enabled').waitFor();
  assert.equal(await page.locator('#placement-angle').inputValue(), '55', 'A newer angle survives run settlement');
  assert.equal(runView(watches[0]).phase, 'edit');
  for (const watch of watches) assert.deepEqual(runState(watch).design, before.design);
  await placedAction(page, watches, () => page.locator('#place-center').click(), 'ramp', 55);
  await runCommit(page, watches, { t: 'speed', speed: 1 });
}
