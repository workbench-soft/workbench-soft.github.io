import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';

export async function waitV3Generation(page, epoch) {
  await page.waitForFunction((expected) => {
    const controls = window.paintAuthorized.controls();
    return controls?.documentVersion === 3 && controls.epoch === expected && !controls.busy;
  }, epoch);
  await waitRoomSaved(page);
  return page.evaluate(() => window.paintAuthorized.v3ServerDocument());
}

export async function prepareExposure(page, value) {
  await page.locator('#colorCorrection').click();
  const dialog = page.getByRole('dialog', { name: 'Color correction' });
  const input = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
  await input.fill(String(value));
  await input.blur();
  return dialog;
}

export async function editExposure(page, value) {
  const dialog = await prepareExposure(page, value);
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
}

export async function replaceV3Generation(page, action, confirmation) {
  await page.getByRole('button', { name: 'Project versions', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Shared project versions' });
  await dialog.getByRole('button', { name: action, exact: true }).click();
  await dialog.getByRole('button', { name: confirmation, exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
}
