import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { joinRoom, roomInvite } from './paint-browser-authenticated-ui.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-pixels.mjs';
import { verifyCachedExport } from './paint-browser-authenticated-export.mjs';

export async function verifyAuthorizedViewer(page) {
  const before = await digest(page);
  const records = await page.evaluate(() => window.paintAuthorized.records());
  await page.locator('#stage').focus();
  await page.keyboard.press('b');
  await drag(page, { x: 690, y: 100 }, { x: 800, y: 140 });
  await page.keyboard.press('Delete');
  await page.evaluate(async () => {
    const invoke = window.paintAuthorized.invoke;
    await invoke('file-port', 'commands.undo');
    await invoke('file-port', 'commands.redo');
    await invoke('layer-controls', 'commands.setOpacity', [20]);
    await invoke('layer-controls', 'commands.commitOpacity');
    await invoke('layer-controls', 'commands.actions.layerAdd');
    await invoke('property-actions', 'commands.clear');
  });
  assert.equal(await digest(page), before, 'Viewer pointer, keyboard and direct command paths preserve artwork');
  assert.deepEqual(
    await page.evaluate(() => window.paintAuthorized.records()),
    records,
    'Viewer commands create no pending update',
  );
  assert.equal(await page.locator('#undo').isDisabled(), true);
  assert.equal(await page.locator('#redo').isDisabled(), true);
}

export async function verifyAuthorizedRevocation({ owner, editor, content, serviceOrigin, expected }) {
  const member = (await editor.evaluate(() => window.paintAuthorized.records()))[0];
  await editor.context().setOffline(true);
  await editor.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
  await draw(editor, '#131722', { x: 710, y: 460 }, { x: 840, y: 490 });
  await editor.waitForFunction(
    () => window.paintAuthorized.status()?.pendingOperations > 0 && window.paintAuthorized.status().localReady,
  );
  const rejected = await digest(editor);
  assert.notEqual(rejected, expected);
  await owner.getByRole('button', { name: 'Manage sharing' }).click();
  const manage = owner.getByRole('dialog', { name: 'Manage sharing' });
  await manage.getByRole('button', { name: 'Revoke access for ' + member.memberId.slice(0, 8) }).click();
  await manage.getByRole('button', { name: 'Revoke member access' }).click();
  await manage.getByRole('button', { name: 'Close', exact: true }).click();
  await editor.context().setOffline(false);
  await editor.waitForFunction(
    () => window.paintAuthorized.status()?.error === 'access' && window.paintAuthorized.status().localReady,
  );
  const retained = (await editor.evaluate(() => window.paintAuthorized.records()))[0];
  assert.equal(retained.rejected, 'access');
  assert.ok(retained.pending > 0);
  await waitRoomPixels(owner, expected);
  await verifyAuthorizedViewer(editor);
  await editor.reload();
  await editor.locator('#layerList .layer-row').waitFor();
  await editor.addScriptTag({ content });
  await editor.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await editor.getByRole('button', { name: 'Saved shared projects' }).click();
  const recovery = editor.getByRole('dialog', { name: 'Saved shared projects' });
  await recovery.getByRole('button', { name: 'Open cached copy for export' }).waitFor();
  assert.equal(await recovery.getByRole('button', { name: /Reconnect/ }).count(), 0);
  await recovery.getByRole('button', { name: 'Open cached copy for export' }).click();
  await recovery.waitFor({ state: 'hidden' });
  await waitRoomPixels(editor, rejected);
  assert.equal(await editor.evaluate(() => window.paintAuthorized.status().role), 'viewer');
  await verifyCachedExport(editor, rejected);
  await editor.getByRole('button', { name: 'Leave shared project' }).click();
  await editor.getByRole('button', { name: 'Leave anyway' }).click();
  await editor.getByRole('button', { name: 'Join', exact: true }).waitFor();
  await joinRoom(editor, await roomInvite(owner, 'editor'), 'Editor returned');
  await waitRoomPixels(editor, expected);
  await waitRoomPixels(owner, expected);
  const records = await editor.evaluate(() => window.paintAuthorized.records());
  assert.ok(records.some((record) => record.id === member.id && record.rejected === 'access' && record.pending > 0));
  assert.ok(
    records.some((record) => record.memberId !== member.memberId && record.role === 'editor' && record.pending === 0),
  );
}
