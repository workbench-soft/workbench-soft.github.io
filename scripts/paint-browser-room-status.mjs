import assert from 'node:assert/strict';
import { expectRoomFocus, roomKeyboardTraversal } from './paint-browser-room-focus.mjs';

export async function verifyRoomStatus(page) {
  await page.evaluate(() => window.paintRoomControls.status());
  const summary = page.locator('.shared-project > summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('region', { name: 'Shared project', exact: true });
  await panel.getByText('Completed artwork changes are shared.', { exact: false }).waitFor();
  assert.ok(!(await panel.innerText()).includes('Other editing tools are unavailable'));
  const leave = panel.getByRole('button', { name: 'Leave shared project' });
  await leave.focus();
  await page.keyboard.press('Enter');
  await expectRoomFocus(page, panel.getByRole('button', { name: 'Keep editing' }));
  assert.equal(
    await page.evaluate(() => window.paintRoomControls.calls().filter(([name]) => name === 'leave').length),
    0,
  );
  await page.keyboard.press('Enter');
  await expectRoomFocus(page, leave);
  await page.keyboard.press('Escape');
  await expectRoomFocus(page, summary);
  assert.equal(await panel.isVisible(), false);
  await page.setViewportSize({ width: 320, height: 667 });
  await page.keyboard.press('Enter');
  const share = page.getByRole('button', { name: 'Share', exact: true });
  await share.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Share this project' });
  await dialog.getByText('3, including hidden layers', { exact: true }).waitFor();
  const field = dialog.locator('input[type="text"]').first();
  await field.focus();
  assert.ok(
    await field.evaluate((element) => {
      const panel = document.querySelector('.shared-project-panel');
      const before = panel.style.pointerEvents;
      // Inert background content still paints; temporarily include it in the paint-order hit test.
      panel.style.pointerEvents = 'auto';
      try {
        const bounds = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
      } finally {
        panel.style.pointerEvents = before;
      }
    }),
    'An open status popover does not visually cover a focused modal field',
  );
  await roomKeyboardTraversal(page, dialog);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await expectRoomFocus(page, share);
  await summary.focus();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 900 });
}
