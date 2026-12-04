import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { RunFaults } from './kinetic-run-fault-route.ts';
import { runView, type RunWatch } from './kinetic-run-observer.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { resetRun, runIdle } from './kinetic-run-support.ts';
import { runPending } from './kinetic-run-storage-support.ts';
import { until } from './kinetic-smoke-helpers.ts';

export async function runConflictSmoke(a: Page, b: Page, watches: RunWatch[], faults: RunFaults) {
  for (const change of ['speed', 'reset'] as const) {
    await runIdle(a);
    faults.hold = true;
    faults.held = undefined;
    await a.locator('#step').click();
    await until(() => !!faults.held, 'A native Step is held before server delivery');
    const original = faults.held!.command,
      count = watches[0].runCommands.length;
    if (change === 'speed') await runCommit(b, [watches[1], watches[0]], { t: 'speed', speed: 2 });
    else await resetRun(b, [b, a], [watches[1], watches[0]]);
    const current = runView(watches[1]);
    assert.equal(
      await a.locator('#step').isDisabled(),
      true,
      'A changed room cannot bypass the saved pending operation',
    );
    faults.hold = false;
    faults.held!.release();
    await until(
      () => watches[0].runRejected.some((result) => result.commandId === original.commandId),
      'The stale immutable command is rejected',
    );
    const rejection = watches[0].runRejected.find((result) => result.commandId === original.commandId)!;
    assert.equal(rejection.reason, 'conflict');
    await runIdle(a);
    assert.deepEqual(runView(watches[0]), current, 'Rejection makes no physics or control change');
    assert.equal(watches[0].runCommands.length, count, 'The client never rebases a rejected Step automatically');
    assert.deepEqual(await runPending(a), []);
    assert.match((await a.locator('#notice').textContent()) ?? '', /simulation changed before your action/i);
    const retry = await runCommit(a, watches, { t: 'step', expectedTick: current.tick });
    assert.notEqual(retry.command.commandId, original.commandId, 'Only a new explicit gesture creates a fresh command');
    assert.equal(retry.command.expectedControlRev, current.controlRev);
    assert.equal(retry.command.runId, current.runId ?? null);
  }
}
