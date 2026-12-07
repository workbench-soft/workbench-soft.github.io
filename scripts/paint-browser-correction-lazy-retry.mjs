import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyCorrectionRendererRetry(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const original = await f.pixel(120, 30);
    const requests = [];
    await f.page.route('**/color-correction-renderer.js*', async (route) => {
      requests.push(route.request().url());
      if (requests.length === 1) await route.abort('failed');
      else await route.continue();
    });
    assert.equal(requests.length, 0);
    // Preview and panel preparation now live in the on-demand renderer.
    // A failed first open must not change the project or add history.
    await f.page.locator('#colorCorrection').click();
    await f.page.getByText('Preview unavailable. Try reopening.', { exact: true }).waitFor();
    assert.deepEqual(await f.pixel(120, 30), original);
    assert.equal(requests.length, 1);
    await f.audit('Correction renderer load error');
    await f.open();
    assert.equal(requests.length, 2);
    assert.notEqual(requests[1], requests[0], 'retry must not reuse a failed module URL');
    await f.editExposure(0.5);
    assert.notDeepEqual(await f.pixel(120, 30), original);
    await f.page.locator('#undo').click();
    assert.deepEqual(await f.pixel(120, 30), original, 'failed load must not add a history entry');
    console.log('Correction renderer: failed first preview leaves original intact; retry and undo passed');
  } finally {
    await f.page.close();
  }
}
