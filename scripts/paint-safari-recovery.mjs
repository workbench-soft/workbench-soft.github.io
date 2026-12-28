import assert from 'node:assert/strict';
import { press, snapshot } from './paint-android-strokes.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { openEditor } from './paint-safari-tab.mjs';

const opened = 'Recent project opened with its edit history.';

/** A reload, a closed tab, a lost server and a full storage keep the picture and its history. */
export async function verifySafariRecovery(browser, url, server) {
  const { page, errors, tab } = await openEditor(browser, url);
  const line = (y) => drag(page, { x: 150, y }, { x: 800, y });
  const status = () => page.locator('#recoveryStatus').textContent();
  const saved = async () => {
    // The save starts a moment after the edit, so an older "saved" line does not count.
    await tab.wait(1500);
    await tab.until(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally'), 'a save');
  };
  const reopened = async (expected, label) => {
    await tab.until((text) => document.querySelector('#status').textContent === text, label, opened);
    assert.deepEqual(await snapshot(tab), expected, `${label}: the picture and its history came back`);
  };
  await press(tab, '[data-tool="brush"]');
  await line(120);
  await line(480);
  await press(tab, '#undo');
  await saved();
  const first = await snapshot(tab);
  assert.ok(first.undo && first.redo, 'Undo and Redo both wait');
  await page.reload();
  await reopened(first, 'reload');

  const { handle } = await page.session.post('/window/new', { type: 'tab' });
  await page.session.close('/window');
  await page.session.post('/window', { handle });
  await page.open(url);
  await tab.until(() => document.querySelector('#layerList .layer-row'), 'a new tab');
  await page.locator('#recentFiles').click();
  await page.locator('#recoveryPanel').getByRole('button', { name: 'Open ' }).click();
  await reopened(first, 'closed tab');

  const { port } = server.address();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  let offline;
  try {
    await line(300);
    await saved();
    offline = await snapshot(tab);
    assert.notEqual(offline.pixels, first.pixels, 'Safari draws without the server');
  } finally {
    await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  }
  await page.reload();
  await reopened(offline, 'lost server');

  await page.evaluate(() => {
    window.paintPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('The storage is full.', 'QuotaExceededError');
    };
  });
  await line(200);
  await tab.wait(4000);
  const message = await status();
  assert.doesNotMatch(message, /^Saved locally/, 'A full storage does not claim a save');
  await page.evaluate(() => (IDBObjectStore.prototype.put = window.paintPut) && null);
  await line(400);
  await saved();
  const last = await snapshot(tab);
  await page.reload();
  await reopened(last, 'full storage');
  await page.close();
  assert.deepEqual(errors, []);
  console.log(`Recovery: reload, closed tab, lost server and full storage, with the message "${message}"`);
}
