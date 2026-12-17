import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { waitRoomPixels } from './paint-browser-authenticated-pixels.mjs';

export async function verifyAuthorizedOffline({ owner, editor, service, serviceOrigin, content }) {
  await service.stop();
  await editor.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
  const before = await digest(editor);
  await draw(editor, '#a52a7a', { x: 220, y: 350 }, { x: 360, y: 370 });
  await editor.waitForFunction(() => {
    const state = window.paintAuthorized.status();
    return state?.pendingOperations > 0 && state.localReady && !state.durable;
  });
  const offlinePixels = await digest(editor);
  assert.notEqual(offlinePixels, before, 'An unexpired cached editor grant permits local offline changes');
  await editor.reload();
  await editor.locator('#layerList .layer-row').waitFor();
  await editor.addScriptTag({ content });
  await editor.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await editor.getByRole('button', { name: 'Saved shared projects' }).click();
  const recovery = editor.getByRole('dialog', { name: 'Saved shared projects' });
  await recovery.getByRole('button', { name: 'Reconnect and retry changes' }).click();
  await recovery.waitFor({ state: 'hidden' });
  await editor.waitForFunction(() => {
    const state = window.paintAuthorized.status();
    return state?.connection === 'offline' && state.localReady && state.pendingOperations > 0;
  });
  await waitRoomPixels(editor, offlinePixels);
  assert.equal(
    await editor.locator('[data-tool="brush"]').isDisabled(),
    false,
    'Offline reload stays editable with a valid cached grant',
  );
  await draw(editor, '#337f55', { x: 420, y: 430 }, { x: 580, y: 450 });
  await editor.waitForFunction(() => window.paintAuthorized.status()?.localReady);
  const expected = await digest(editor);
  assert.notEqual(expected, offlinePixels);
  await service.restart();
  await Promise.all([waitRoomSaved(owner), waitRoomSaved(editor)]);
  await waitRoomPixels(owner, expected);
  await waitRoomPixels(editor, expected);
  assert.deepEqual(
    await editor.evaluate(async () => (await window.paintAuthorized.records()).map((record) => record.pending)),
    [0],
  );
  return expected;
}
