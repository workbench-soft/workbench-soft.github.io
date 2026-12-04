import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { assertPresencePixel, relayPresence } from './paint-browser-collaboration-presence-utils.mjs';

export async function verifyPresenceSelection(first, second) {
  const local = () => first.evaluate(() => window.paintCollaboration.presence.local()?.selection);
  const full = { x: 0, y: 0, w: 960, h: 600 };
  const waitFull = () =>
    first.waitForFunction(() => {
      const selection = window.paintCollaboration.presence.local()?.selection;
      return selection?.x === 0 && selection.y === 0 && selection.w === 960 && selection.h === 600;
    });
  await first.locator('[data-tool="rectSelect"]').click();
  await first.locator('#selectionFeather').fill('0');
  await first.locator('#selectionMode').selectOption('replace');
  await drag(first, { x: 120, y: 100 }, { x: 280, y: 220 });
  // Do not hover after pointerup: the completed mask itself must publish its new bounds.
  await first.waitForFunction(() => window.paintCollaboration.presence.local()?.selection?.w > 100);
  const selection = await local();
  for (const [key, value] of Object.entries({ x: 120, y: 100, w: 160, h: 120 }))
    assert.ok(Math.abs(selection[key] - value) <= 2, 'Committed rectangle publishes ' + key);
  await relayPresence(first, second);
  const edge = { x: selection.x + selection.w / 2, y: selection.y };
  await assertPresencePixel(second, edge, '#d12475');

  // Keyboard activation must not depend on a pointer sample or accidentally create artwork.
  await first.locator('#invert').focus();
  await first.keyboard.press('Enter');
  await waitFull();
  assert.deepEqual(await local(), full);
  await first.locator('#stage').focus();
  await first.keyboard.press('Control+a');
  await waitFull();
  await first.locator('#invert').focus();
  await first.keyboard.press('Enter');
  assert.equal(await local(), null, 'Inverting all selected pixels clears presence immediately');
  await relayPresence(first, second);
  await assertPresencePixel(second, edge, '#d12475', false);

  await first.locator('#stage').focus();
  await first.keyboard.press('Control+a');
  await waitFull();
  await first.keyboard.press('Control+d');
  assert.equal(await local(), null, 'Keyboard deselect clears presence immediately');
  await first.evaluate(() => new Promise((resolve) => setTimeout(resolve, 75)));
  assert.equal(await local(), null, 'A queued old selection cannot reappear after deselect');
  await relayPresence(first, second);
  await assertPresencePixel(second, edge, '#d12475', false);
}
