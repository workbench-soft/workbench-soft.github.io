import assert from 'node:assert/strict';
import { roomKeyboardTraversal } from './paint-browser-room-focus.mjs';

export async function verifyRoomFocusWrap(page, dialog) {
  const viewport = page.viewportSize();
  assert.ok(viewport, 'Focus-wrap checks require a restorable viewport');
  try {
    await page.setViewportSize({ width: 320, height: 480 });
    assert.ok(
      await dialog.evaluate((element) => element.scrollHeight > element.clientHeight),
      'A short mobile dialog requires scrolling during forward and reverse focus wrap',
    );
    await roomKeyboardTraversal(page, dialog);
  } finally {
    await page.setViewportSize(viewport);
  }
}
