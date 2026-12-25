import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { runReady, runIdle } from './kinetic-run-support.ts';
import { runPending } from './kinetic-run-storage-support.ts';
import { runState, runView, type RunWatch } from './kinetic-run-observer.ts';
import type { TransportFaults } from './kinetic-transport-fault-route.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';
import { campaignId } from '../src/shared/machine-curated-campaign.ts';

type Action = 'play' | 'pause' | 'reset' | 'level';
export async function transportGesture(page: Page, action: Action) {
  await closePanels(page);
  if (action === 'level') {
    page.once('dialog', (dialog) => void dialog.accept());
    await page.locator('#campaign-open').click();
    const campaign = page.getByRole('dialog');
    await campaign.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
    await campaign.getByLabel('Search campaign', { exact: true }).fill('Hamster express');
    await campaign.locator(`[data-campaign-mission="${campaignId(-2)}"]`).click();
  } else await page.locator('#' + action).click();
}

export async function recoverTransport(
  a: Page,
  watches: [RunWatch, RunWatch],
  faults: TransportFaults,
  action: Action,
) {
  const [owner, peer] = watches;
  const before = runView(peer);
  const revision = peer.current!.rev;
  const replacement = action === 'reset' || action === 'level';
  const phase = action === 'play' ? 'running' : action === 'pause' ? 'paused' : 'edit';
  faults.original = undefined;
  faults.dropped = false;
  faults.drop = true;
  await runIdle(a);
  await transportGesture(a, action);
  await until(
    () => faults.dropped && peer.current?.view.controlRev === before.controlRev + 1 && runView(peer).phase === phase,
    'Peer observes the committed ' + action + ' despite a lost acknowledgement',
  );
  const original = faults.original!;
  assert.equal(original.op.t, action);
  assert.equal(original.expectedControlRev, before.controlRev);
  assert.equal(original.expectedRev, revision);
  assert.equal(peer.current!.rev, revision + Number(replacement));
  const committed = runView(peer);
  const design = runState(peer).design;
  const sent = () => faults.commands.filter((command) => command.commandId === original.commandId);
  assert.deepEqual(
    (await runPending(a)).map((row) => row.command),
    [original],
  );
  const count = sent().length;

  await a.reload();
  await connected(a);
  await until(
    () => !!owner.current && runState(owner).transportCapabilities?.length === 0,
    'Replacement transport capabilities are withheld after reload',
  );
  assert.equal(await a.locator('#reset').isDisabled(), true);
  assert.equal(sent().length, count, 'Unsupported transport does not fall back or replay');
  assert.deepEqual(
    (await runPending(a)).map((row) => row.command),
    [original],
  );
  faults.hide = false;
  faults.drop = false;
  await a.reload();
  await runReady(a, owner);
  assert.ok(owner.runAcks.some((ack) => ack.commandId === original.commandId));
  assert.ok(sent().length > count);
  for (const copy of sent()) assert.deepEqual(copy, original, 'Replay never changes the saved command');
  assert.deepEqual(await runPending(a), []);
  assert.equal(owner.current!.rev, revision + Number(replacement));
  assert.equal(runView(owner).controlRev, committed.controlRev);
  assert.equal(runView(owner).runId, committed.runId);
  assert.equal(runView(owner).phase, phase);
  assert.deepEqual(runState(owner).design, design);
  if (phase !== 'running') assert.deepEqual(runView(owner), committed, 'Paused/reset state never advances on replay');
}
