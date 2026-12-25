import assert from 'node:assert/strict';
import { digest } from './paint-browser-soak-photo-source.mjs';

// The 96 MiB history holds 3 pictures of 8 MP.
const steps = 3;

async function walk(page, button, expected, message) {
  let pressed;
  for (const state of expected) {
    pressed = Date.now();
    await page.locator(button).click();
    assert.equal(await digest(page), state, message);
  }
  assert.equal(await page.locator(button).isDisabled(), true, message + ' and stops there');
  return pressed;
}

/** Undo and Redo give the exact bytes of the last 3 edits. states ends with the current picture.
 * Returns the time of the last Redo. */
export async function verifyExactHistory(page, states, message) {
  assert.equal(await digest(page), states.at(-1), message + ' shows the last edit');
  await walk(page, '#undo', states.slice(-steps - 1, -1).reverse(), message + ': Undo is exact');
  return walk(page, '#redo', states.slice(-steps), message + ': Redo is exact');
}

async function savedAt(page) {
  return page.evaluate(async () => {
    const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    try {
      const id = sessionStorage.getItem('paint-recent-project');
      return (await runRecoveryTransaction(db, 'readonly', (store) => store.get(id)))?.updated ?? 0;
    } finally {
      db.close();
    }
  });
}

/** Waits until the autosave holds a change made at `edited`. */
export async function waitForAutosave(page, edited) {
  const start = performance.now();
  while ((await savedAt(page)) < edited) {
    assert.ok(performance.now() - start < 60_000, 'The autosave finishes within a minute');
    await page.waitForTimeout(250);
  }
}

/** Reloads the page and checks the picture and its history. */
export async function verifyRecovered(page, states) {
  const start = performance.now();
  await page.reload();
  await page
    .locator('#status', { hasText: 'Recent project opened with its edit history.' })
    .waitFor({ timeout: 60_000 });
  const openMs = performance.now() - start;
  await verifyExactHistory(page, states, 'The reopened project');
  return openMs;
}
