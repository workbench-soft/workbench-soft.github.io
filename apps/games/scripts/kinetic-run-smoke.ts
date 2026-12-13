import { openMissionTransitionWorkshop, joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { emptyRunWatch, watchRun, runView } from './kinetic-run-observer.ts';
import { runFaultRoute } from './kinetic-run-fault-route.ts';
import { runReady, runShot } from './kinetic-run-support.ts';
import { runBasicSmoke } from './kinetic-run-basic-smoke.ts';
import { runSpeedSmoke } from './kinetic-run-speed-smoke.ts';
import { runPoseCoverage, runReplaySmoke } from './kinetic-run-replay-smoke.ts';
import { runConflictSmoke } from './kinetic-run-conflict-smoke.ts';
import { runWinningSmoke } from './kinetic-run-winning-smoke.ts';
import { runLocalSmoke } from './kinetic-run-local-smoke.ts';
import { runPerformanceSmoke } from './kinetic-run-performance.ts';
import { runAccessibility } from './kinetic-run-accessibility.ts';
import { runSpeedFocusSmoke } from './kinetic-run-focus-smoke.ts';

export async function runControlSmoke(source: Page) {
  const browser = source.context().browser()!;
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage(),
    b = await mobile.newPage();
  const watches = [emptyRunWatch(), watchRun(b)],
    faults = await runFaultRoute(a, watches[0]);
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
    console.log('Run controls: native Step and speed on independent desktop and touch peers');
    await openMissionTransitionWorkshop(a, source.url());
    await runReady(a, watches[0]);
    await joinFreeWorkshop(a, b);
    await runReady(b, watches[1]);
    assert.notEqual(watches[0].actors.at(-1), watches[1].actors.at(-1));
    await runBasicSmoke(a, b, watches);
    await runSpeedFocusSmoke(a, watches[0], faults);
    const rates = await runSpeedSmoke(a, b, watches);
    const performance = await runPerformanceSmoke(a, b, watches);
    await runPoseCoverage(a, watches[0], faults);
    await runReplaySmoke(a, watches, faults);
    await runConflictSmoke(a, b, watches, faults);
    await runAccessibility(a, b);
    await runWinningSmoke(a, b, watches, faults);
    await runLocalSmoke(a, false);
    await runLocalSmoke(a, true);
    assert.deepEqual(
      watches.flatMap((watch) => watch.rawRun),
      [],
    );
    assert.deepEqual(
      watches.flatMap((watch) => watch.rejected),
      [],
    );
    assert.deepEqual(
      watches[0].runRejected.map((result) => result.reason),
      ['conflict', 'conflict'],
    );
    assert.deepEqual(watches[1].runRejected, []);
    assert.deepEqual(errors, []);
    console.log(
      JSON.stringify({
        check: 'kinetic-run-controls',
        passed: true,
        rates,
        performance,
        viewports: ['1280x800', '360x640 touch emulation', '390x844 touch emulation', '844x390 touch emulation'],
        recovery: [
          'pose coverage',
          'lost ACK',
          'immutable reload replay',
          'stale control/run',
          'winning replay',
          'local IDB failure',
        ],
        boundary:
          'Browser reload proves client and local-storage recovery; Worker reconstruction is covered by Worker tests.',
      }),
    );
  } catch (error) {
    console.error(
      'Run controls browser failure',
      error,
      watches.map((watch) => ({
        view: watch.current ? runView(watch) : undefined,
        commands: watch.runCommands.slice(-3),
        rejected: watch.runRejected,
      })),
    );
    for (const [index, page] of [a, b].entries()) await runShot(page, 'failure-' + index).catch(() => undefined);
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
