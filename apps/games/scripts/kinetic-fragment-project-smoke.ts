import { openFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { historyState, watchHistory } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { emptyFragmentWorkshop } from './kinetic-fragment-fixture-support.ts';
import { buildFragmentChain } from './kinetic-fragment-chain.ts';
import { fragmentBackupRoundTrip } from './kinetic-fragment-project-support.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import {
  fragmentInsert,
  fragmentReady,
  fragmentShot,
  fragmentTimings,
  selectedFragment,
} from './kinetic-fragment-support.ts';
import { idleFrameSmoke } from './kinetic-idle-frame-smoke.ts';
import { fragmentLimitSmoke } from './kinetic-fragment-limit-smoke.ts';

export async function fragmentProjectSmoke(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({ acceptDownloads: true, hasTouch: true, viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    watch = watchHistory(page);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await openFreeWorkshop(page, source.url());
    await fragmentReady(page, watch);
    await emptyFragmentWorkshop(page, [watch]);
    console.log('Fragments P03: build a 100-part connected chain through public controls');
    const chain = await buildFragmentChain(page, [watch], 100, false);
    const original = page.url(),
      started = performance.now();
    await page.locator('#zoom-reset').click();
    await fragmentShot(page, '100-part-chain');
    const backup = await fragmentBackupRoundTrip(page, '100-part spring chain');
    await fragmentReady(page, watch);
    assert.notEqual(page.url(), original);
    assert.deepEqual(backup.design, chain, 'Actual export contains all 100 parts and 99 exact connections');
    assert.deepEqual(historyState(watch).design, chain, 'Import restores the complete exported design');
    await page.reload();
    await fragmentReady(page, watch);
    assert.deepEqual(historyState(watch).design, chain, 'Restored room survives reload with exact identities');
    fragmentTimings.push({
      operation: 'save-export-import-restore-reload',
      parts: 100,
      milliseconds: performance.now() - started,
    });
    const ids = chain.parts.slice(0, 10).map((part) => part.id);
    await selectGroup(page, ids);
    await page.locator('#copy-selection').click();
    await page
      .locator('#clipboard-status')
      .filter({ hasText: /Copied 10 parts|Clipboard access is unavailable/ })
      .waitFor({ state: 'attached' });
    await openClipboardText(page);
    assert.deepEqual(
      JSON.parse(await page.locator('#clipboard-text').inputValue()).design,
      selectedFragment(chain, ids),
    );
    const copy = await fragmentInsert(page, [watch], selectedFragment(chain, ids), () =>
      page.locator('#paste-text').click(),
    );
    assert.equal(copy.fragment.links.length, 9, 'The copied subgroup leaves its external chain connection out');
    await historyReverse(page, [watch], 'undo', chain);
    await historyReverse(page, [watch], 'redo', copy.after.design);
    await historyReverse(page, [watch], 'undo', chain);
    await fragmentLimitSmoke(page, watch, chain);
    await idleFrameSmoke(page);
    await fragmentShot(page, '100-restored-copy-undo');
    await page.goto(original);
    await fragmentReady(page, watch);
    assert.deepEqual(historyState(watch).design, chain, 'Restored-workshop edits never alter the original room');
    assert.deepEqual(watch.rejected, []);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('Fragment P03 failure', error, watch.states.at(-1), watch.commands.slice(-3));
    await fragmentShot(page, 'project-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
