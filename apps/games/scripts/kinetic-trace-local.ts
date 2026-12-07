import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { localReady, localSaved, newLocalProject, placeLocalBall } from './kinetic-local-project-support.ts';
import { localRunDraft, localRunRecord } from './kinetic-run-storage-support.ts';
import { runIdle } from './kinetic-run-support.ts';
import { traceDownload } from './kinetic-trace-files.ts';
import { openTrace, closeTrace, traceReady, traceShot } from './kinetic-trace-support.ts';
import { selectPart, closePanels } from './kinetic-panel-smoke-support.ts';

export async function traceLocal(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await page.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(page);
    await newLocalProject(page, 'Local replay acceptance');
    await localSaved(page);
    await placeLocalBall(page);
    await localSaved(page);
    await closePanels(page);
    await page.locator('#step').tap();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await localSaved(page);
    await runIdle(page);
    const run = await localRunRecord(page),
      draft = await localRunDraft(page);
    await selectPart(page, draft.backup.design.parts[0].id);
    let sockets = 0;
    page.on('websocket', () => sockets++);
    await openTrace(page, true);
    await traceReady(page);
    const saved = await traceDownload(page, () => page.locator('#replay-export').tap(), 'w07-trace-local');
    assert.equal(saved.document.checkpoint.tick, run.checkpoint!.tick);
    assert.deepEqual(saved.document.blueprint.design, draft.backup.design);
    await traceShot(page, 'local-touch-capture');
    await closeTrace(page, '#replay-capture');
    await page.reload();
    await localReady(page);
    await runIdle(page);
    assert.deepEqual(await localRunRecord(page), run);
    assert.deepEqual(await localRunDraft(page), draft);
    assert.equal(sockets, 0, 'Local replay capture/export/reload never opens a room socket');
  } finally {
    await context.close();
  }
}
