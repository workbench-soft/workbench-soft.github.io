import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchKillable } from './paint-browser-killable.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { drag } from './paint-browser-move.mjs';
import { savedSteps } from './paint-browser-recovery-durable-record.mjs';

const fileName = 'crash.paint.json';

/** Keeps the next project write open after the browser accepted its data, so the stop always hits it. */
async function holdNextWrite(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, ...args) {
      const request = put.call(this, value, ...args);
      if (this.transaction.db.name === 'workbench-paint-recovery' && value.project) {
        IDBObjectStore.prototype.put = put;
        const hold = () => {
          window.paintWriteHeld = true;
          this.get('hold').addEventListener('success', hold, { once: true });
        };
        request.addEventListener('success', hold, { once: true });
      }
      return request;
    };
  });
}

async function openEditor(context, url) {
  const page = await context.newPage();
  await page.goto(url);
  await page.locator('#layerList .layer-row').first().waitFor();
  return page;
}

async function interruptWrite(context, url, stop) {
  const page = await openEditor(context, url);
  await openAdmissionFile(page, await projectAdmissionFixture(page), fileName);
  await page.locator('#status', { hasText: 'Layered project opened.' }).waitFor();
  const saved = await prepareCancellationHistory(page);
  await savedSteps(page, 1, 1);
  await holdNextWrite(page);
  await drag(page, { x: 5, y: 8 }, { x: 32, y: 8 });
  assert.notDeepEqual(await readAdmissionPixels(page), saved.before, 'the interrupted stroke changes pixels');
  await page.waitForFunction(() => window.paintWriteHeld);
  await stop(page);
  return saved;
}

async function assertLastCompleteCopy(context, url, { before, later }) {
  const page = await openEditor(context, url);
  await page.locator('#recentFiles').click();
  await page.getByRole('button', { name: `Open ${fileName}`, exact: true }).click();
  await page.locator('#status', { hasText: 'Recent project opened with its edit history.' }).waitFor();
  assert.deepEqual(await readAdmissionPixels(page), before, 'the last complete copy reopens exactly');
  await page.locator('#redo').click();
  assert.deepEqual(await readAdmissionPixels(page), later, 'its Redo step is exact');
  await page.locator('#undo').click();
  await page.locator('#undo').click();
  assert.equal(await page.locator('#undo').isDisabled(), true, 'the interrupted step left no history');
}

async function verifyKilledBrowser(chromium, url) {
  const profile = await mkdtemp(join(tmpdir(), 'paint-crash-'));
  let editor;
  try {
    editor = await launchKillable(chromium, profile);
    const saved = await interruptWrite(editor.context, url, editor.kill);
    editor = await launchKillable(chromium, profile);
    await assertLastCompleteCopy(editor.context, url, saved);
  } finally {
    await editor?.kill();
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}
// W04.5: a tab closed or a browser killed during a write leaves the previous complete copy.
export async function verifyInterruptedWrite(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const saved = await interruptWrite(context, url, (page) => page.close());
  await assertLastCompleteCopy(context, url, saved);
  await context.close();
  const engine = browser.browserType();
  if (engine.name() === 'chromium') await verifyKilledBrowser(engine, url);
  console.log('An interrupted recovery write reopens the last complete copy and its history');
}
