import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { installFullScopeProbe } from './paint-browser-full-scope-probe.mjs';

export async function verifyFullScopeUI(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(
    browser,
    url,
    axe,
    false,
    undefined,
    installFullScopeProbe,
  );
  const start = dialog.getByRole('button', { name: 'Measure full resolution', exact: true });
  const back = dialog.getByRole('button', { name: 'Return to live preview', exact: true });
  const full = dialog.getByText('Full-resolution sRGB measurements. Density is shown logarithmically.', {
    exact: true,
  });
  const preview = dialog.getByText(/^Measurements of the sRGB preview/);
  const requestCount = () => page.evaluate(() => window.paintFullScopeProbe.requests.length);
  const waitRequest = (count) =>
    page.waitForFunction((count) => window.paintFullScopeProbe.requests.length === count, count);
  const waitAbort = (index) =>
    page.waitForFunction((index) => window.paintFullScopeProbe.requests[index].signal.aborted, index);
  const complete = (index) => page.evaluate((index) => window.paintFullScopeProbe.resolve(index), index);
  try {
    const section = dialog.locator('summary').filter({ hasText: /^Scopes$/ });
    await section.click();
    await preview.waitFor();
    assert.equal(await requestCount(), 0, 'Full resolution never starts implicitly');
    await start.focus();
    await page.keyboard.press('Enter');
    await waitRequest(1);
    await dialog.getByText('Measuring full resolution…', { exact: true }).waitFor();
    await audit('Request full-resolution scope with the keyboard');
    await complete(0);
    await full.waitFor();
    await dialog.getByText('Clipping detected in the full-resolution image.', { exact: true }).waitFor();
    await dialog
      .getByRole('figure', { name: 'Red · Histogram', exact: true })
      .getByText('P05 / P50 / P95: 255 / 255 / 255', { exact: true })
      .waitFor();
    await audit('Full-size result is explicitly labeled');
    await back.focus();
    await page.keyboard.press('Enter');
    await preview.waitFor();
    assert.equal(await start.evaluate((element) => element === document.activeElement), true);
    await audit('Return to live preview');
    await start.click();
    await waitRequest(2);
    await back.click();
    await waitAbort(1);
    await complete(1);
    await preview.waitFor();
    assert.equal(await full.count(), 0);
    await audit('Cancel running full-size measurement');
    await start.click();
    await waitRequest(3);
    await dialog.getByLabel('Scope comparison', { exact: true }).selectOption('before');
    await waitAbort(2);
    await complete(2);
    await preview.waitFor();
    assert.equal(await full.count(), 0);
    await audit('Changing scope comparison retires pending full-size work');
    await start.click();
    await waitRequest(4);
    await page.evaluate(() => window.paintFullScopeProbe.reject(3));
    await dialog.getByRole('alert').filter({ hasText: 'Full-resolution scopes unavailable.' }).waitFor();
    await audit('Full-size measurement failure');
    await back.click();
    await start.click();
    await waitRequest(5);
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('0.5');
    await exposure.blur();
    await waitAbort(4);
    await preview.waitFor();
    await complete(4);
    await audit('Draft edits retire full-size results even when viewing Before');
    await start.click();
    await waitRequest(6);
    await section.click();
    await waitAbort(5);
    await section.click();
    await preview.waitFor();
    assert.equal(await requestCount(), 6, 'Reopening scopes does not resurrect a cancelled intent');
    await audit('Closing and reopening the scope section');
    await start.click();
    await waitRequest(7);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await waitAbort(6);
    console.log(
      'Full-size scope UI: explicit request, keyboard, labels, failure, stale replies and cancellation passed',
    );
  } finally {
    await page.close();
  }
}
