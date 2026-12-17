import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { CampaignRecord } from '../src/kinetic/campaign-notebook-record.ts';
import { runMissionFixture } from './kinetic-run-mission-fixture.ts';
import { runView, runState, type RunWatch } from './kinetic-run-observer.ts';
import type { RunFaults } from './kinetic-run-fault-route.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { runMode, runReady, runShot } from './kinetic-run-support.ts';
import { runPending, runRows } from './kinetic-run-storage-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';
import { historyView } from './kinetic-history-observer.ts';
import { countText } from '../src/components/kinetic/count-text.ts';
import progressEn from '../src/kinetic/i18n/text/progress-panel/en.ts';

/** The English catalogue line the progress panel shows after one verified win. */
const oneVerified = countText('en', 1, progressEn.verified);

export async function runWinningSmoke(a: Page, b: Page, watches: RunWatch[], faults: RunFaults) {
  const fixture = await runMissionFixture(a, watches),
    histories = watches.map(historyView);
  const completed = runState(watches[0]).roomCompleted;
  await runCommit(a, watches, { t: 'speed', speed: 0.25 });
  await closePanels(a);
  await a.locator('#play').click();
  await runMode([a, b], watches, 'running');
  await until(
    () => runView(watches[0]).tick >= fixture.winningTick - 20,
    'Slow playback approaches the final verified tick',
  );
  await a.locator('#pause').click();
  await runMode([a, b], watches, 'paused');
  assert.ok(runView(watches[0]).tick < fixture.winningTick, 'The final winning tick remains for native Step');
  while (runView(watches[0]).tick < fixture.winningTick - 1) {
    await a.waitForTimeout(150);
    await runCommit(a, watches, { t: 'step', expectedTick: runView(watches[0]).tick });
  }
  const before = runView(watches[0]),
    revision = watches[0].current!.rev;
  faults.dropAck = true;
  faults.dropped = false;
  faults.original = undefined;
  await a.waitForTimeout(150);
  await a.locator('#step').click();
  await until(
    () => faults.dropped && watches.every((watch) => runView(watch).phase === 'victory'),
    'One Step durably wins while its ACK is lost',
  );
  await a.locator('#victory [data-result="won"]').filter({ hasText: 'Mission complete' }).waitFor();
  const original = faults.original!;
  assert.equal(original.op.t, 'step');
  assert.deepEqual(original.op, { t: 'step', expectedTick: fixture.winningTick - 1 });
  for (const watch of watches) {
    assert.equal(runView(watch).tick, fixture.winningTick);
    assert.equal(watch.current!.rev, revision + 1);
    assert.equal(runState(watch).roomCompleted, completed + 1);
    assert.deepEqual(runState(watch).design, fixture.design);
  }
  assert.deepEqual(watches.map(historyView), histories);
  assert.deepEqual(
    (await runPending(a)).map((row) => row.command),
    [original],
  );
  await a.locator('#campaign-progress').filter({ hasText: oneVerified }).waitFor({ state: 'attached' });
  await a.getByText('Best successful design: 2 placed parts.', { exact: true }).waitFor({ state: 'attached' });
  const notebook = await runRows<CampaignRecord>(a, 'kinetic-campaign-notebook-v1', 'missions');
  assert.equal(notebook.find((entry) => entry.level === fixture.level)?.attempts, 1);
  faults.unsupported = false;
  faults.dropAck = false;
  await a.reload();
  await runReady(a, watches[0]);
  assert.ok(watches[0].runAcks.some((ack) => ack.commandId === original.commandId));
  const copies = watches[0].runCommands.filter((command) => command.commandId === original.commandId);
  assert.ok(copies.length >= 2);
  for (const command of copies) assert.deepEqual(command, original);
  assert.equal(runView(watches[0]).tick, fixture.winningTick);
  assert.equal(runView(watches[0]).controlRev, before.controlRev + 1);
  assert.equal(watches[0].current!.rev, revision + 1, 'Winning replay creates no second result revision');
  assert.equal(runState(watches[0]).roomCompleted, completed + 1, 'Winning replay grants no second room completion');
  await a.locator('#campaign-progress').filter({ hasText: oneVerified }).waitFor({ state: 'attached' });
  assert.deepEqual(await runRows(a, 'kinetic-campaign-notebook-v1', 'missions'), notebook);
  assert.deepEqual(await runPending(a), []);
  assert.equal(await a.locator('#step').isDisabled(), true);
  await runShot(a, 'winning-step-recovered');
}
