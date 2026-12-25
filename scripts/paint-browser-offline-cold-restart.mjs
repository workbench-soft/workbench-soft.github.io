import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reopenCheckpoint, saveCheckpoint } from './paint-browser-cold-restart-steps.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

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
    const checkpoint = await withOfflineEditor(chromium, profile, 0, (page, url) =>
      saveCheckpoint(page, url, 'cold-restart.paint.json'),
    );
    await withOfflineEditor(chromium, profile, Number(new URL(checkpoint.url).port), (page, url) =>
      reopenCheckpoint(page, url, checkpoint),
    );
    console.log('Compiled Paint cold restart recovered the exact Recent project pixels and Undo/Redo offline');
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
}
