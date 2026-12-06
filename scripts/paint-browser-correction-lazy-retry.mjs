import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';

export async function verifyCorrectionRendererRetry(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe);
  try {
    const pixel = () =>
      page.locator('#image').evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(50, 30, 1, 1).data));
    const original = await pixel();
    const requests = [];
    await page.route('**/color-correction-renderer.js*', async (route) => {
      requests.push(route.request().url());
      if (requests.length === 1) await route.abort('failed');
      else await route.continue();
    });
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('1');
    await exposure.blur();
    assert.equal(requests.length, 0);
    const apply = dialog.getByRole('button', { name: 'Apply', exact: true });
    await apply.click();
    await dialog
      .getByText('Could not apply. Your original is unchanged. Reopen or try again.', { exact: true })
      .waitFor();
    assert.deepEqual(await pixel(), original);
    assert.equal(await exposure.inputValue(), '1');
    assert.equal(requests.length, 1);
    await audit('Correction renderer load error');
    await apply.click();
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(requests.length, 2);
    assert.notEqual(requests[1], requests[0], 'retry must not reuse a failed module URL');
    assert.notDeepEqual(await pixel(), original);
    await page.locator('#undo').click();
    assert.deepEqual(await pixel(), original, 'failed load must not add a history entry');
    console.log('Correction renderer: failed fetch leaves original and draft intact; retry and undo passed');
  } finally {
    await page.close();
  }
}
