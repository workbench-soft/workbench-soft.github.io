import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { runState, type RunWatch } from './kinetic-run-observer.ts';
import { connected, until } from './kinetic-smoke-helpers.ts';

export type ObservedMember = { page: Page; watch: RunWatch };

export async function pauseMemberRun({ page, watch }: ObservedMember) {
  await page.locator('#play').click();
  await until(
    () => watch.current?.view.phase === 'running' && watch.frames.some((frame) => frame.tick > 0),
    'Authenticated owner receives a running frame',
  );
  const runId = watch.current?.view.runId;
  assert.ok(runId, 'The active simulation has an authoritative run ID');
  await page.locator('#pause').click();
  await until(() => watch.states.at(-1)?.phase === 'paused', 'Owner receives the durable paused state');
  const paused = runState(watch);
  assert.equal(paused.runControl.runId, runId);
  assert.ok(paused.runControl.tick > 0);
  return paused;
}

export async function verifyMemberRecovery(
  owner: ObservedMember,
  member: ObservedMember,
  count: number,
  paused: ReturnType<typeof runState>,
) {
  const peers = (expected: number) =>
    owner.page.waitForFunction(
      (value) => document.getElementById('people')?.textContent?.trim() === value + ' online',
      expected,
    );
  await peers(count);
  const { page, watch } = member;
  const actor = watch.actors.at(-1);
  assert.ok(actor, 'The returning browser is an authenticated participant');
  const welcomes = watch.actors.length;
  const snapshots = watch.states.length;
  const url = page.url();
  await page.goto('about:blank');
  await peers(count - 1);
  assert.equal((await page.goto(url))?.status(), 200);
  await connected(page);
  await until(
    () => watch.actors.length > welcomes && watch.states.length > snapshots,
    'Rejoin receives a new identity envelope and authoritative snapshot',
  );
  await peers(count);
  assert.equal(watch.actors.at(-1), actor, 'Rejoin preserves the participant identity');
  const returned = runState(watch);
  assert.equal(returned.phase, 'paused');
  assert.equal(returned.rev, paused.rev);
  assert.deepEqual(returned.runControl, paused.runControl, 'Rejoin preserves run identity, tick and active time');
  assert.deepEqual(returned.design, paused.design, 'Rejoin restores the exact shared design');
}
