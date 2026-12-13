import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { emptyRunWatch, runState, runView, watchRun } from './kinetic-run-observer.ts';
import { transportFaultRoute } from './kinetic-transport-fault-route.ts';
import { recoverTransport, transportGesture } from './kinetic-transport-recovery.ts';
import { runReady, runIdle } from './kinetic-run-support.ts';
import { emptyFragmentWorkshop, fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { runPending } from './kinetic-run-storage-support.ts';
import { until } from './kinetic-smoke-helpers.ts';

export async function transportRecoverySmoke(browser: Browser, origin: string) {
  const aContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const bContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const a = await aContext.newPage(),
      b = await bContext.newPage();
    const owner = emptyRunWatch(),
      peer = watchRun(b);
    const faults = await transportFaultRoute(a, owner);
    const errors: string[] = [];
    for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
    await openMissionTransitionWorkshop(a, origin);
    await runReady(a, owner);
    await joinFreeWorkshop(a, b);
    await runReady(b, peer);
    assert.notEqual(owner.actors.at(-1), peer.actors.at(-1));
    await emptyFragmentWorkshop(a, [owner, peer]);
    await fragmentPlace(a, [owner, peer], 'ball', 480, 100);
    for (const action of ['play', 'pause', 'reset', 'level'] as const)
      await recoverTransport(a, [owner, peer], faults, action);

    // Hold an owner's Reset while the other editor commits a newer Reset.
    await runIdle(a);
    faults.original = undefined;
    faults.hold = true;
    await transportGesture(a, 'reset');
    await until(() => !!faults.release, 'A native Reset is held before server delivery');
    const original = faults.original!;
    const revision = peer.current!.rev;
    await runIdle(b);
    await transportGesture(b, 'reset');
    await until(
      () => [owner, peer].every((watch) => watch.current?.rev === revision + 1),
      'Other editor commits a replacement first',
    );
    const authoritative = runView(peer);
    const design = runState(peer).design;
    faults.hold = false;
    faults.release!();
    await until(
      () => owner.runRejected.some((result) => result.commandId === original.commandId && result.reason === 'conflict'),
      'A stale Reset is explicitly rejected',
    );
    await runIdle(a);
    assert.equal(owner.current!.rev, revision + 1);
    assert.deepEqual(runView(owner), authoritative);
    assert.deepEqual(runState(owner).design, design);
    assert.equal(faults.commands.filter((command) => command.commandId === original.commandId).length, 1);
    assert.deepEqual(await runPending(a), []);
    assert.deepEqual(errors, []);
    console.info(
      'KINETIC_TRANSPORT_RECOVERY_SMOKE',
      JSON.stringify({
        actions: ['play', 'pause', 'reset', 'level'],
        lostAck: true,
        reload: true,
        capabilityLoss: true,
        staleReset: true,
      }),
    );
  } finally {
    await aContext.close();
    await bContext.close();
  }
}
