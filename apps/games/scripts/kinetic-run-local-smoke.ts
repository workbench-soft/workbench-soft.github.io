import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { localReady, localSaved, newLocalProject } from './kinetic-local-project-support.ts';
import { chooseRunSpeed, runIdle, runOptions, runShot } from './kinetic-run-support.ts';
import { localRunDraft, localRunRecord } from './kinetic-run-storage-support.ts';
import { runLocalFault } from './kinetic-run-local-fault.ts';
import { closePanels } from './kinetic-panel-smoke-support.ts';

export async function runLocalSmoke(source: Page, mobile: boolean) {
  const context = await source
    .context()
    .browser()!
    .newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      isMobile: mobile,
      hasTouch: mobile,
    });
  const page = await context.newPage(),
    errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(page);
    await newLocalProject(page, 'Run controls ' + (mobile ? 'touch' : 'desktop'));
    await localSaved(page);
    const draft = await localRunDraft(page),
      address = page.url();
    let sockets = 0;
    page.on('websocket', () => sockets++);
    await chooseRunSpeed(page, 0.25);
    await localSaved(page);
    await runIdle(page);
    const edit = await localRunRecord(page);
    assert.equal(edit.schemaVersion, 2);
    assert.equal(edit.timing.speed, 0.25);
    assert.equal(edit.checkpoint, undefined, 'Edit speed does not invent a simulation run');
    await page.reload();
    await localReady(page);
    await runIdle(page);
    await runOptions(page);
    assert.equal(await page.locator('#run-speed').inputValue(), '0.25');
    assert.deepEqual(await localRunRecord(page), edit);
    await closePanels(page);
    if (mobile) await page.locator('#step').tap();
    else await page.locator('#step').press('Enter');
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await localSaved(page);
    await runIdle(page);
    assert.equal((await localRunRecord(page)).checkpoint?.tick, 1);
    await page.locator('#step').click();
    await localSaved(page);
    await runIdle(page);
    const stepped = await localRunRecord(page);
    assert.equal(stepped.checkpoint?.tick, 2);
    assert.equal(stepped.checkpoint?.elapsedMs, 0);
    await chooseRunSpeed(page, 2);
    await localSaved(page);
    await runIdle(page);
    await page.locator('#play').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
    await page.waitForTimeout(550);
    await page.locator('#pause').click();
    await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    await localSaved(page);
    await runIdle(page);
    const saved = await localRunRecord(page);
    assert.equal(saved.timing.speed, 2);
    assert.ok(saved.checkpoint!.tick > 2 && saved.checkpoint!.elapsedMs > 0);
    await page.reload();
    await localReady(page);
    await runIdle(page);
    assert.equal(page.url(), address);
    assert.deepEqual(await localRunRecord(page), saved, 'Reload preserves the exact committed v2 recipe');
    assert.deepEqual(await localRunDraft(page), draft, 'Local run controls never create a blueprint revision');
    await runLocalFault(page);
    await runOptions(page);
    await runShot(page, mobile ? 'local-mobile' : 'local-desktop');
    assert.equal(sockets, 0, 'Local controls and reload never open room sockets');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}
