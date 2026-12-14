import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { shareRoom, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';

async function install(page, content, serviceOrigin) {
  await page.addScriptTag({ content });
  await page.evaluate((origin) => window.paintAuthorized.install(origin, true, true), serviceOrigin);
}

async function reloadAndInstall(page, content, serviceOrigin) {
  await page.reload();
  await page.locator('#layerList .layer-row').waitFor();
  await install(page, content, serviceOrigin);
}

export async function verifyV3AutomaticStartup(client, serviceOrigin, content) {
  const page = await client({ automatic: true });
  try {
    await shareRoom(page);
    const expected = await digest(page);
    const [membership] = await page.evaluate(() => window.paintAuthorized.invoke('shared-room-controls', 'recoveries'));
    assert.equal(membership.documentVersion, 3);
    assert.equal(membership.active, true);
    await reloadAndInstall(page, content, serviceOrigin);
    await waitRoomSaved(page);
    assert.equal(await digest(page), expected);

    await page.route(serviceOrigin + '/v1/rooms/**', (route) => route.abort());
    await reloadAndInstall(page, content, serviceOrigin);
    await page.waitForFunction(() => {
      const state = window.paintAuthorized.controls();
      const status = window.paintAuthorized.status();
      return state?.documentVersion === 3 && state.role === 'viewer' && status?.connection === 'offline';
    });
    assert.equal(await digest(page), expected);
    await page.unroute(serviceOrigin + '/v1/rooms/**');
    await reloadAndInstall(page, content, serviceOrigin);
    await waitRoomSaved(page);
    assert.equal(await digest(page), expected);

    await page.evaluate(() => window.paintAuthorized.invoke('collaboration-status', 'leave'));
    await page.waitForFunction(() => window.paintAuthorized.controls()?.mode === 'local');
    const inactive = await page.evaluate(
      async (id) =>
        (await window.paintAuthorized.invoke('shared-room-controls', 'recoveries')).find((item) => item.id === id),
      membership.id,
    );
    assert.equal(inactive.active, false);
    let serviceRequests = 0;
    const observe = (request) => {
      if (request.url().startsWith(serviceOrigin + '/v1/rooms')) serviceRequests++;
    };
    page.on('request', observe);
    await reloadAndInstall(page, content, serviceOrigin);
    await page.waitForFunction(() => window.paintAuthorized.controls()?.mode === 'local');
    page.off('request', observe);
    assert.equal(serviceRequests, 0);
    console.log('V3 startup resumes after reload, falls back offline and respects explicit leave');
  } finally {
    await page.close();
  }
}
