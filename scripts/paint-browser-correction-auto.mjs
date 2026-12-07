import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { autoProbe, observeAutoWorker, releaseAutoReply } from './paint-browser-correction-auto-probe.mjs';

const startName = 'Professional auto color correction';
const cancelName = 'Cancel Auto analysis';
const cancelled = 'Auto analysis canceled. No automatic changes were applied.';

export async function verifyAutoProposal(page, dialog, exposure) {
  await observeAutoWorker(page);
  await dialog.getByRole('button', { name: startName, exact: true }).click();
  await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
  assert.ok(Number(await exposure.inputValue()) > 0);
  assert.deepEqual(await autoProbe(page), { created: 1, terminated: 1, replies: 1 });
}

async function verifyCancellation(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe);
  try {
    await observeAutoWorker(page, 'hold');
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    const start = dialog.getByRole('button', { name: startName, exact: true });
    const cancel = dialog.getByRole('button', { name: cancelName, exact: true });
    await exposure.fill('0.3');
    await exposure.blur();
    await start.click();
    await cancel.waitFor();
    await page.waitForFunction(() => window.__paintAutoProbe.replies === 1);
    assert.equal(await dialog.getByRole('button', { name: 'Apply', exact: true }).isDisabled(), true);
    await audit('Auto analysis in progress');
    await cancel.focus();
    await page.keyboard.press('Enter');
    await dialog.getByText(cancelled, { exact: true }).waitFor();
    await releaseAutoReply(page);
    assert.equal(await exposure.inputValue(), '0.3');
    assert.equal(await start.evaluate((element) => element === document.activeElement), true);
    assert.equal((await autoProbe(page)).terminated, 1);
    await audit('Auto analysis keyboard cancellation');
    await start.click();
    await page.waitForFunction(() => window.__paintAutoProbe.replies === 2);
    await exposure.fill('0.7');
    await exposure.blur();
    await releaseAutoReply(page);
    await dialog.getByText(cancelled, { exact: true }).waitFor();
    assert.equal(await exposure.inputValue(), '0.7');
    assert.equal((await autoProbe(page)).terminated, 2);
    assert.equal(await dialog.getByRole('button', { name: 'Apply', exact: true }).isEnabled(), true);
    await audit('Manual edit supersedes Auto');
    await start.click();
    await page.waitForFunction(() => window.__paintAutoProbe.replies === 3);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await releaseAutoReply(page);
    assert.equal((await autoProbe(page)).terminated, 3);
    await page.locator('#colorCorrection').click();
    assert.equal(await exposure.inputValue(), '0');
    await audit('Reopen after canceled Auto session');
    console.log('Auto worker: cancellation, stale manual result, focus and session cleanup passed');
  } finally {
    await page.close();
  }
}

async function verifyFallback(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe);
  try {
    await observeAutoWorker(page, 'unavailable');
    const lock = dialog.getByRole('checkbox', { name: 'Keep during Auto: Exposure (EV)', exact: true });
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('0.4');
    await exposure.blur();
    await lock.check();
    await dialog.getByRole('button', { name: startName, exact: true }).click();
    await dialog.locator('summary').filter({ hasText: 'Last Auto changes' }).waitFor();
    assert.equal(await exposure.inputValue(), '0.4');
    assert.deepEqual(await autoProbe(page), { created: 1, terminated: 0, replies: 0 });
    await audit('Auto CPU fallback and preserved lock');
    await dialog.getByRole('button', { name: startName, exact: true }).click();
    await page.waitForFunction(() => window.__paintAutoProbe.created === 2);
    await dialog.getByRole('button', { name: startName, exact: true }).waitFor();
    assert.equal(await exposure.inputValue(), '0.4');
    await audit('Repeated Auto with locked manual value');
    console.log('Auto worker unavailable: CPU fallback and repeated locked analysis passed');
  } finally {
    await page.close();
  }
}

export async function verifyAutoInteractions(browser, url, axe) {
  await verifyCancellation(browser, url, axe);
  await verifyFallback(browser, url, axe);
}
