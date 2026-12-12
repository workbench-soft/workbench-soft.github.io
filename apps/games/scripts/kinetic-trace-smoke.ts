import { openFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import {
  emptyTraceWatch,
  watchTrace,
  traceStamp,
  traceUnchanged,
  traceProgress,
  privatePackets,
} from './kinetic-trace-observer.ts';
import { traceMutationPackets } from './kinetic-trace-outbound.ts';
import { traceRoute } from './kinetic-trace-route.ts';
import { traceFixture } from './kinetic-trace-fixture.ts';
import { traceAvailability } from './kinetic-trace-availability.ts';
import { traceInspection } from './kinetic-trace-inspection.ts';
import { traceFiles } from './kinetic-trace-files.ts';
import { traceStorage } from './kinetic-trace-storage.ts';
import { tracePlayback } from './kinetic-trace-playback.ts';
import { tracePreparation } from './kinetic-trace-preparation.ts';
import { traceLayout } from './kinetic-trace-layout.ts';
import { tracePerformance } from './kinetic-trace-performance.ts';
import { traceReplacement } from './kinetic-trace-replacement.ts';
import { traceCancel } from './kinetic-trace-cancel.ts';
import { traceLocal } from './kinetic-trace-local.ts';
import { closeTrace, traceShot } from './kinetic-trace-support.ts';
import { traceReport } from './kinetic-trace-report.ts';
import { traceInputs } from './kinetic-trace-inputs.ts';

export async function traceReplaySmoke(source: Page) {
  const browser = source.context().browser()!;
  const hostContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const viewerContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const host = await hostContext.newPage(),
    viewer = await viewerContext.newPage();
  const watches = [watchTrace(host), emptyTraceWatch()],
    faults = await traceRoute(viewer, watches[1]);
  const errors: string[] = [];
  for (const page of [host, viewer]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    if (process.env.KINETIC_SCREENSHOT_DIR) await mkdir(process.env.KINETIC_SCREENSHOT_DIR, { recursive: true });
    console.log('Trace/replay: public private-viewer inspection, capture and isolated native replay controls');
    await openFreeWorkshop(host, source.url());
    await connected(host);
    const ids = await traceFixture(host, viewer, watches);
    await traceAvailability(host, viewer, watches);
    const inspection = await traceInspection(host, viewer, watches, ids);
    const inputs = await traceInputs(host, watches, ids.source);
    const original = traceStamp(watches),
      progress = await Promise.all([host, viewer].map(traceProgress));
    const captured = await traceFiles(viewer, watches[1]);
    assert.deepEqual(
      captured.document.checkpoint.switchEvents,
      inputs,
      'The real export retains the ordered live input journal',
    );
    await tracePlayback(viewer, captured.document);
    await traceStorage(viewer, captured.raw);
    await tracePreparation(viewer, captured.path);
    const viewports = await traceLayout(viewer);
    const performance = await tracePerformance(viewer);
    await traceReplacement(viewer, captured.path);
    traceUnchanged(watches, original);
    assert.deepEqual(
      await Promise.all([host, viewer].map(traceProgress)),
      progress,
      'Replay never awards local completion',
    );
    await traceCancel(host, viewer, watches, faults);
    await closeTrace(viewer);
    await traceLocal(host);
    assert.deepEqual(privatePackets(watches[0]), [], 'Private packets never leak to the unsubscribed host');
    assert.deepEqual(traceMutationPackets(watches[1].sent), [], 'The viewer never sends a room mutation');
    assert.deepEqual(
      watches.flatMap((watch) => [...watch.rejected, ...watch.runRejected]),
      [],
    );
    assert.deepEqual(errors, []);
    await traceReport({ inspection, performance, viewports });
  } catch (error) {
    console.error(
      'Trace/replay browser failure',
      error,
      watches.map((watch) => ({
        sent: watch.sent.slice(-5),
        private: privatePackets(watch).slice(-3),
        run: watch.current,
      })),
    );
    for (const [index, page] of [host, viewer].entries())
      await traceShot(page, 'failure-' + index).catch(() => undefined);
    throw error;
  } finally {
    await hostContext.close();
    await viewerContext.close();
  }
}
