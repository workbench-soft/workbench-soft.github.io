import assert from 'node:assert/strict';
import { press, snapshot } from './paint-android-strokes.mjs';

const ready = (tab) => tab.until(() => !!document.querySelector('#layerList .layer-row'), 'the editor');
const status = (tab) => tab.evaluate(() => document.querySelector('#recoveryStatus').textContent);

async function saved(tab) {
  // The save starts a moment after the edit, so an older "saved" line does not count.
  await tab.wait(1500);
  await tab.until(
    () => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally'),
    'a local save',
  );
}

async function assertReopened(tab, expected, label) {
  await ready(tab);
  await tab.until(() => !document.querySelector('#undo').disabled, `${label}: the history`);
  await tab.wait(500);
  assert.deepEqual(await snapshot(tab), expected, `${label}: the picture and its history came back`);
}

export async function verifyPhoneRecovery(tab, input) {
  const results = [];
  await input.stroke('touchscreen', [150, 120], [800, 120]);
  await input.stroke('touchscreen', [150, 480], [800, 480]);
  await press(tab, '#undo');
  await saved(tab);
  const first = await snapshot(tab);
  await tab.send('Page.reload');
  await tab.wait(1500);
  await assertReopened(tab, first, 'reload');
  results.push('reload');

  // The renderer process ends at once, as when Android takes its memory back.
  tab.send('Page.crash').catch(() => {});
  await tab.wait(1500);
  await tab.send('Page.reload');
  await tab.wait(1500);
  await assertReopened(tab, first, 'killed tab');
  results.push('killed tab');

  await tab.cable(false);
  await input.stroke('touchscreen', [150, 300], [800, 300]);
  await saved(tab);
  const offline = await snapshot(tab);
  assert.notEqual(offline.pixels, first.pixels, 'the phone draws without a connection');
  await tab.cable(true);
  await tab.send('Page.reload');
  await tab.wait(1500);
  await assertReopened(tab, offline, 'lost connection');
  results.push('lost connection');

  // The phone's Chrome ignores the storage limit of DevTools, so each write gets the browser's own error.
  await tab.evaluate(() => {
    window.paintPut = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('The storage is full.', 'QuotaExceededError');
    };
  });
  await input.stroke('touchscreen', [150, 200], [800, 200]);
  await tab.wait(4000);
  const full = await snapshot(tab);
  const message = await status(tab);
  assert.doesNotMatch(message, /^Saved locally/, 'a full storage does not claim a save');
  assert.notEqual(full.pixels, offline.pixels, 'the phone draws on with a full storage');
  await tab.evaluate(() => {
    IDBObjectStore.prototype.put = window.paintPut;
  });
  await input.stroke('touchscreen', [150, 400], [800, 400]);
  await saved(tab);
  const last = await snapshot(tab);
  await tab.send('Page.reload');
  await tab.wait(1500);
  await assertReopened(tab, last, 'full storage');
  results.push(`full storage, with the message "${message}"`);
  return results;
}
