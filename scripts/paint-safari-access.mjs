import assert from 'node:assert/strict';
import { verifyPhoneAccess } from './paint-android-access.mjs';
import { openEditor } from './paint-safari-tab.mjs';

/** Run on a fresh page even when the gesture check fails. */
export async function verifySafariAccess(browser, url) {
  const { page, errors, tab } = await openEditor(browser, url);
  const views = await verifyPhoneAccess(tab);
  await page.close();
  assert.deepEqual(errors, []);
  console.log(`Accessibility rules, 44 px targets and width pass in ${views}`);
}
