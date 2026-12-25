import { digest } from './paint-browser-collaboration-utils.mjs';
import { waitRoomPixels, waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitVersionedEpoch } from './paint-browser-versioned-state.mjs';
import { sameSource, snapshot } from './paint-browser-versioned-source.mjs';
export { sameSource, snapshot, source } from './paint-browser-versioned-source.mjs';

export const row = (page, name) =>
  page.locator('#layerList .layer-row').filter({
    has: page
      .locator('.layer-select span')
      .filter({ hasText: new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }),
  });
export const select = (page, name) => row(page, name).locator('.layer-select').click();
export async function settled(owner, peer) {
  await waitRoomSaved(owner);
  if (peer) {
    await waitRoomSaved(peer);
    await waitRoomPixels(peer, await digest(owner));
    await sameSource(owner, peer);
  }
}
export async function rename(page, name) {
  await page.locator('#layerRename').click();
  const dialog = page.getByRole('dialog', { name: 'Rename layer' });
  await dialog.getByRole('textbox', { name: 'Layer name' }).fill(name);
  await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
}
export async function reloadShared(page, content, serviceOrigin) {
  const { epoch, revision } = await snapshot(page, 'confirmed');
  await page.reload();
  await page.locator('#layerList .layer-row').first().waitFor();
  await page.addScriptTag({ content });
  await page.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  await dialog.getByRole('button', { name: /^Reconnect (?:and retry changes|to project)$/ }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
  await waitVersionedEpoch(page, epoch, revision);
}

export async function reopenCurrent(page, content, serviceOrigin, epoch, current) {
  await page.reload();
  await page.locator('#layerList .layer-row').first().waitFor();
  await page.addScriptTag({ content });
  await page.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  const row = dialog.locator('li').filter({ hasText: `Saved version ${epoch}; current version ${current}.` });
  await row.getByRole('button', { name: 'Open current shared project' }).click();
  await row.getByRole('button', { name: 'Open current version', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitVersionedEpoch(page, current);
}
