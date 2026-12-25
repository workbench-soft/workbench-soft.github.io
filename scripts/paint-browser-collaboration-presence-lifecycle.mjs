import assert from 'node:assert/strict';
import { mousePointerId } from './paint-browser-engine-steps.mjs';
import { digest, exportEncoded, startStroke } from './paint-browser-collaboration-utils.mjs';
import {
  assertEmptyPresence,
  assertPresencePixel,
  hoverPresence,
  relayPresence,
} from './paint-browser-collaboration-presence-utils.mjs';

export async function verifyPresenceLifecycle(first, second) {
  const targetPixels = await digest(second);
  const targetDocument = await exportEncoded(second);
  await first.locator('[data-tool="brush"]').click();
  await first.locator('#color').fill('#00aa77');
  await first.locator('#size').fill('20');
  await first.locator('#opacity').fill('100');
  await startStroke(first, { x: 200, y: 200 }, { x: 400, y: 200 });
  // WebKit can deliver the last moves after the driver's call returns.
  await first.waitForFunction(() => window.paintCollaboration.presence.local()?.stroke?.points.at(-1).x > 398);
  await relayPresence(first, second);
  await assertPresencePixel(second, { x: 300, y: 200 }, '#00aa77');
  assert.equal(await digest(second), targetPixels, 'Live peer strokes occupy the presence overlay, not artwork');
  assert.deepEqual(await exportEncoded(second), targetDocument, 'Presence delivery never appends raster operations');
  await first
    .locator('#viewport')
    .dispatchEvent('pointercancel', { pointerId: mousePointerId, pointerType: 'mouse', bubbles: true });
  assert.equal(
    await first.evaluate(() => window.paintCollaboration.presence.local().stroke),
    null,
    'Gesture cancellation clears the published stroke immediately',
  );
  await first.mouse.up();
  await relayPresence(first, second);
  await assertPresencePixel(second, { x: 300, y: 200 }, '#00aa77', false);
  await first.mouse.move(5, 5);
  assert.equal(
    await first.evaluate(() => window.paintCollaboration.presence.local().cursor),
    null,
    'Leaving the canvas clears the cursor immediately',
  );
  await relayPresence(first, second);
  await assertEmptyPresence(second);

  await hoverPresence(first, { x: 300, y: 250 });
  await relayPresence(first, second);
  await first.evaluate(() => window.paintCollaboration.presence.setVisibility('hidden'));
  assert.equal(await first.evaluate(() => window.paintCollaboration.presence.local().cursor), null);
  await relayPresence(first, second);
  await assertEmptyPresence(second);
  await first.evaluate(() => window.paintCollaboration.presence.setVisibility('visible'));
  await first.evaluate(() => window.paintCollaboration.setRole('viewer'));
  await hoverPresence(first, { x: 320, y: 240 });
  await first.mouse.down();
  await first.mouse.move(500, 400, { steps: 4 });
  await first.mouse.up();
  await hoverPresence(first, { x: 340, y: 260 });
  assert.equal(
    await first.evaluate(() => window.paintCollaboration.presence.local().stroke),
    null,
    'Viewers publish cursors but cannot start live drawing strokes',
  );
  await relayPresence(first, second);
  await assertPresencePixel(second, { x: 340, y: 260 }, '#d12475');
  await first.evaluate(() => window.paintCollaboration.detach());
  assert.equal(await first.evaluate(() => window.paintCollaboration.presence.local()), null);
  await relayPresence(first, second);
  await assertEmptyPresence(second);
  assert.equal(await second.evaluate(() => window.paintCollaboration.presence.participants().length), 1);
  const writes = await first.evaluate(() => window.paintCollaboration.presence.counts().writes);
  await first.mouse.move(550, 450);
  await first.evaluate(() => new Promise((resolve) => setTimeout(resolve, 60)));
  assert.deepEqual(
    await first.evaluate(() => window.paintCollaboration.presence.counts()),
    { writes, listeners: 0 },
    'Leaving removes channel listeners and pending pointer publication',
  );
  await second.evaluate(() => window.paintCollaboration.detach());
  await assertEmptyPresence(second);
  assert.equal(await second.evaluate(() => window.paintCollaboration.presence.participants()), null);
}
