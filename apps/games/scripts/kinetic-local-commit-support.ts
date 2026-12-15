import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import type { Page } from 'playwright';
import { localRunDraft } from './kinetic-run-storage-support.ts';
import { localSaved } from './kinetic-local-project-support.ts';
import { runShot } from './kinetic-run-support.ts';

// The previous revision can still show Saved while the released touch is being delivered.
// Observe the actual durable revision, without retrying the gesture or accepting extra edits.
export async function localCommit(page: Page, revision: number, action: string) {
  const deadline = Date.now() + 15_000;
  let draft = await localRunDraft(page);
  while (draft.revision < revision && Date.now() < deadline) {
    await delay(50);
    draft = await localRunDraft(page);
  }
  if (draft.revision !== revision) {
    const state = await page.evaluate(() => ({
      notice: document.getElementById('notice-panel')?.textContent,
      status: document.getElementById('save-status')?.getAttribute('data-status'),
      placement: document.getElementById('quick-cancel-place') !== null,
      mode: document.getElementById('mode')?.textContent,
    }));
    console.error('KUX08 local commit failure', { action, expected: revision, actual: draft.revision, state });
    await runShot(page, 'kux08-local-commit-failure-' + action);
  }
  assert.equal(draft.revision, revision, 'Exactly one durable local edit: ' + action);
  await localSaved(page);
  return draft;
}
