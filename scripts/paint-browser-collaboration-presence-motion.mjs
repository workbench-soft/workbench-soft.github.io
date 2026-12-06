import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import {
  assertPresencePixel,
  assertStableParticipants,
  captureParticipants,
  hoverPresence,
  relayPresence,
} from './paint-browser-collaboration-presence-utils.mjs';

export async function verifyPresenceMotion(first, second, name) {
  const color = '#d12475';
  await hoverPresence(first, { x: 300, y: 220 });
  await relayPresence(first, second);
  await assertPresencePixel(second, { x: 300, y: 220 }, color);
  if (process.env.PAINT_BROWSER_DIST === '1') {
    const panel = second.locator('.shared-project');
    await panel.locator('summary').click();
    assert.equal(await panel.locator('.shared-participants li').count(), 2);
    assert.ok((await panel.locator('.shared-participants').textContent()).includes(name));
    assert.equal(await panel.locator('.shared-participants img').count(), 0);
    assert.equal(
      await second.evaluate(() => window.presenceInjected),
      undefined,
      'Participant names are rendered as text, never interpreted as markup',
    );
  }
  await captureParticipants(second);
  let point;
  for (let index = 0; index < 5; index++) {
    point = { x: 310 + index * 10, y: 230 + index * 5 };
    await hoverPresence(first, point);
    await relayPresence(first, second);
  }
  await assertStableParticipants(second);
  await first.locator('[data-tool="eraser"]').click();
  await first.waitForFunction(() => window.paintCollaboration.presence.local()?.tool === 'eraser');
  await relayPresence(first, second);
  assert.equal(
    await second.evaluate(
      () => window.paintCollaboration.presence.participants().find((peer) => peer.clientId === 101).tool,
    ),
    'eraser',
  );
  await hoverPresence(first, point);
  await relayPresence(first, second);
  const before = await second.locator('#stage').boundingBox();
  await second.locator('#plus').click();
  await second.waitForFunction(
    (width) => document.getElementById('stage').getBoundingClientRect().width !== width,
    before.width,
  );
  await assertPresencePixel(second, point, color);
  const zoomed = await second.locator('#stage').boundingBox();
  assert.notEqual(zoomed.width, before.width, 'Receiver zoom changes the document projection');
  await second.locator('[data-tool="hand"]').click();
  await drag(second, { x: 500, y: 350 }, { x: 550, y: 380 });
  await assertPresencePixel(second, point, color);
  const panned = await second.locator('#stage').boundingBox();
  assert.ok(Math.abs(panned.x - zoomed.x) > 20, 'Receiver pan moves the overlay with document coordinates');
}
