import assert from 'node:assert/strict';
import { waitResourceCondition } from './paint-browser-upscale-resources-fixture.mjs';
import {
  assertResourcePreview,
  assertResourceRelease,
  resourceArtwork,
} from './paint-browser-upscale-resources-support.mjs';

export async function resourceFailureRetry(page, fixture, before, audit) {
  for (const mode of ['fail', 'malformed']) {
    const start = fixture.events.length;
    fixture.configure(mode);
    await page.locator('#upscaleStart').click();
    await page.waitForFunction(() => {
      const status = document.getElementById('upscaleStatus').textContent;
      return !document.getElementById('upscaleStart').disabled && /exhaustion|output|prediction/i.test(status);
    });
    assert.equal(await page.locator('#upscalePreview').isVisible(), false);
    assert.equal(await page.locator('#upscaleProgress').isVisible(), false);
    assertResourceRelease(fixture.events.slice(start));
    assert.deepEqual(await resourceArtwork(page), before, 'Inference failure cannot modify artwork or history.');
    await audit('Upscale ' + mode + ' recovery');
  }
  const start = fixture.events.length;
  fixture.configure('success', true);
  await page.locator('#upscaleStart').click();
  await fixture.waitGate('release');
  assert.equal(await page.locator('#upscalePreview').isVisible(), false, 'No result before async release settles.');
  assert.equal(await page.locator('#upscaleStart').isDisabled(), true);
  assertResourceRelease(fixture.events.slice(start));
  await fixture.release('release');
  await page.locator('#upscalePreview').waitFor();
  await assertResourcePreview(page);
  assert.deepEqual(await resourceArtwork(page), before, 'Successful inference leaves original layers unchanged.');
  await audit('Upscale result after retry');
}

export async function resourceCancelRestart(page, fixture, before, audit, workers) {
  fixture.configure('hold');
  await page.locator('#upscaleStart').click();
  await fixture.waitGate('hold');
  const worker = workers.at(-1);
  let closed = false;
  worker.once('close', () => (closed = true));
  assert.equal(await page.locator('#upscaleClose').textContent(), 'Cancel');
  await audit('Upscale running with cancellation');
  await page.locator('#upscaleClose').focus();
  await page.keyboard.press('Enter');
  await waitResourceCondition(() => closed, 'Cancelling inference terminates its worker.');
  await page.locator('#upscaleDialog').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => document.activeElement?.id === 'upscale');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'upscale');
  assert.deepEqual(await resourceArtwork(page), before, 'Cancellation preserves artwork and history.');
  fixture.configure('success', true);
  await page.locator('#upscale').click();
  await page.locator('#upscaleStart').click();
  await fixture.waitGate('release');
  await fixture.release('hold');
  assert.equal(await page.locator('#upscalePreview').isVisible(), false, 'Cancelled inference cannot publish late.');
  await fixture.release('release');
  await page.locator('#upscalePreview').waitFor();
  await assertResourcePreview(page);
  assert.deepEqual(await resourceArtwork(page), before);
  await audit('Upscale successful restart');
}
