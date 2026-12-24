import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { versionedProjects } from './paint-browser-project-versions-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';

const fileName = 'cold-restart.paint.json';
const recentId = (page) => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));

async function withOfflineEditor(chromium, profile, port, exercise) {
  const { server, url } = await startPaintServer({ port });
  let offline;
  let context;
  try {
    offline = await startOfflineProxy(url);
    context = await chromium.launchPersistentContext(profile, {
      headless: true,
      proxy: offline.proxy,
      viewport: { width: 1280, height: 900 },
    });
    await offline.verify(context);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    const result = await exercise(page, url);
    assert.deepEqual(errors, [], 'no uncaught errors during disconnected cold restart');
    return result;
  } finally {
    try {
      await context?.close();
    } finally {
      offline?.close();
      await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
  }
}

export async function verifyOfflineColdRestart(chromium) {
  assert.equal(process.env.PAINT_BROWSER_DIST, '1', 'cold restart checks the compiled editor');
  const profile = await mkdtemp(join(tmpdir(), 'paint-cold-restart-'));
  try {
    const checkpoint = await withOfflineEditor(chromium, profile, 0, async (page, url) => {
      // Version three holds a masked layer correction, a second record and a composition correction.
      await openAdmissionFile(page, (await versionedProjects(page))[3], fileName);
      await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
      const original = await readAdmissionPixels(page);
      const { before, later } = await prepareCancellationHistory(page);
      assert.notDeepEqual(before, original, 'the first stroke changes pixels');
      await page.waitForFunction((name) => {
        return document.querySelector('#recoveryStatus').textContent.startsWith(`Saved locally: ${name}.`);
      }, fileName);
      const id = await recentId(page);
      assert.ok(id, 'autosave assigns an identity');
      return { url, id, original, before, later, project: await saveAdmissionProject(page) };
    });

    await withOfflineEditor(chromium, profile, Number(new URL(checkpoint.url).port), async (page, url) => {
      assert.equal(url, checkpoint.url, 'the local origin survives the restart');
      await page.waitForFunction(
        () => document.querySelector('#recoveryStatus').textContent === 'Select a recent file to continue editing.',
      );
      assert.equal(await recentId(page), null, 'the restarted tab has no prior session state');
      await page.locator('#recentFiles').click();
      await page.getByRole('button', { name: `Open ${fileName}`, exact: true }).click();
      await page.waitForFunction(
        () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
      );
      assert.equal(await recentId(page), checkpoint.id, 'Recent reopens the original durable identity');
      await page.locator('#photoDropHint').waitFor();
      assert.equal(
        await page.locator('#viewport').evaluate((element) => getComputedStyle(element).outlineStyle),
        'dashed',
      );
      assert.deepEqual(await readAdmissionPixels(page), checkpoint.before, 'checkpoint pixels survive restart');
      assert.deepEqual(await saveAdmissionProject(page), checkpoint.project, 'layers, masks and corrections survive');
      await page.locator('#redo').click();
      assert.deepEqual(await readAdmissionPixels(page), checkpoint.later, 'Redo restores the second stroke');
      await page.locator('#undo').click();
      assert.deepEqual(await readAdmissionPixels(page), checkpoint.before, 'Undo restores the checkpoint');
      await page.locator('#undo').click();
      assert.deepEqual(await readAdmissionPixels(page), checkpoint.original, 'Undo restores the original pixels');
    });
    console.log('Compiled Paint cold restart recovered the exact Recent project pixels and Undo/Redo offline');
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}
