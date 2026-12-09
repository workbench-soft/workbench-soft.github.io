import assert from 'node:assert/strict';
import { auditPaintAccessibility } from './paint-browser-quality-audit.mjs';
import { expectRoomFocus } from './paint-browser-room-focus.mjs';

export async function verifyHistoricalRoomStatus(page) {
  await page.evaluate(() => {
    window.paintRoomControls.local();
    window.paintRoomControls.status(true);
  });
  const summary = page.locator('.shared-project > summary');
  await summary.waitFor();
  await summary.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('region', { name: 'Shared project', exact: true });
  await panel.getByText('Version 1 · View only', { exact: true }).waitFor();
  assert.match(await panel.innerText(), /Current shared artwork is unchanged/);
  assert.doesNotMatch(await panel.innerText(), /A durable server save has not been confirmed/);
  await auditPaintAccessibility(panel, 'Historical shared-project status');
  const exportButton = panel.getByRole('button', { name: 'Export project copy', exact: true });
  await exportButton.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.paintRoomControls.calls().at(-1)?.[0] === 'export');
  const leave = panel.getByRole('button', { name: 'Leave shared project', exact: true });
  await leave.focus();
  await page.keyboard.press('Enter');
  await panel.waitFor({ state: 'hidden' });
  assert.deepEqual(await page.evaluate(() => window.paintRoomControls.calls().at(-1)), ['leave']);
  await expectRoomFocus(page, page.getByRole('button', { name: 'Saved shared projects' }));
}
