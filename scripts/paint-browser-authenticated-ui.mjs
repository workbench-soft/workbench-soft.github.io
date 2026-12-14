import assert from 'node:assert/strict';
import { waitForBrowser } from './paint-browser-wait.mjs';

export async function authorizedPage(
  context,
  url,
  content,
  serviceOrigin,
  errors,
  enableV3 = false,
  automatic = false,
) {
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator('#layerList .layer-row').waitFor();
  await page.addScriptTag({ content });
  await page.evaluate(
    ([origin, v3, auto]) => window.paintAuthorized.install(origin, v3, auto),
    [serviceOrigin, enableV3, automatic],
  );
  await page.getByRole('button', { name: 'Share', exact: true }).waitFor();
  return page;
}

export async function waitRoomSaved(page) {
  await page.waitForFunction(
    () => {
      const state = window.paintAuthorized.status();
      return (
        state?.connection === 'connected' &&
        state.providerSynced &&
        state.localReady &&
        state.durable &&
        state.pendingOperations === 0
      );
    },
    undefined,
    { timeout: 30000 },
  );
}

export async function waitRoomPixels(page, expected, { changed = false } = {}) {
  return waitForBrowser(
    page,
    async ({ expected, changed }) => {
      const canvas = document.querySelector('#image');
      const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', pixels));
      const digest = Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('');
      return (changed ? digest !== expected : digest === expected) && digest;
    },
    { expected, changed },
    { label: changed ? 'Rendered peer pixels changed' : 'Exact rendered peer pixels' },
  );
}

export async function shareRoom(page, { expectedLayers = 1 } = {}) {
  const writes = [];
  const observe = (request) => {
    if (request.url().includes('/v1/rooms') && ['POST', 'PUT'].includes(request.method()))
      writes.push(request.method());
  };
  page.on('request', observe);
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Share this project' });
  await dialog.getByText(`${expectedLayers}, including hidden layers`, { exact: true }).waitFor();
  await dialog.getByLabel('Shared project name').fill('Authenticated browser artwork');
  await dialog.getByLabel('Display name').fill('Owner');
  assert.equal(await dialog.getByRole('button', { name: 'Upload and create' }).isDisabled(), true);
  assert.deepEqual(writes, [], 'Preparing and reviewing a share preview makes no service write or artwork upload');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Upload and create' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
  page.off('request', observe);
  assert.ok(writes.includes('PUT'), 'Confirmed sharing uploads private artwork through the real service');
  assert.equal(await page.evaluate(() => window.paintAuthorized.status().role), 'owner');
}

export async function roomInvite(page, role) {
  await page.getByRole('button', { name: 'Manage sharing' }).click();
  const dialog = page.getByRole('dialog', { name: 'Manage sharing' });
  const create = dialog.getByRole('button', { name: `Create ${role} invitation` });
  await create.click();
  const input = dialog.getByLabel(`${role === 'editor' ? 'Editor' : 'Viewer'} invitation link`);
  await input.waitFor();
  const url = await input.inputValue();
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  return url;
}

export async function joinRoom(page, invitation, name) {
  await page.getByRole('button', { name: 'Join', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Join a shared project' });
  await dialog.getByLabel('Invitation link').fill(invitation);
  await dialog.getByLabel('Display name').fill(name);
  await dialog.getByRole('button', { name: 'Join project' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
}
