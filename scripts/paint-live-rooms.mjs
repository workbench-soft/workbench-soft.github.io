import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join as path } from 'node:path';
import { openPc } from './paint-two-device-open.mjs';
import { picture, press, same, saved } from './paint-two-device-page.mjs';
import { startStage } from './paint-two-device-stage.mjs';
import { assertViewer, join, shareFrom } from './paint-two-device-steps.mjs';

/**
 * Two people and a viewer in one room of the published Paint, each in a browser of their own.
 * PAINT_LIVE_ROOMS=1 creates 1 room with a made-up picture on the live service. Without it the
 * same steps run on a service of this PC. The profile folder keeps the owner's right to the room.
 */
const { chromium } = createRequire(path(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const live = process.env.PAINT_LIVE_ROOMS === '1';
const folder = process.env.PAINT_LIVE_PROFILE;
assert.ok(folder, 'PAINT_LIVE_PROFILE names the folder for the browser of the owner');
const stage = live ? { url: 'https://workbench-soft.com/paint/', close() {} } : await startStage();
const options = { channel: 'chrome', ignoreHTTPSErrors: !live, timeout: 300_000 };
const said = (text) => console.log(`passed: ${text}`);
const open = async (context) => {
  const device = await openPc({ newContext: async () => context }, stage.url);
  const click = (id) => device.evaluate((name) => document.getElementById(name).click(), id);
  return { ...device, click, connection: (on) => context.setOffline(!on) };
};
const owned = await chromium.launchPersistentContext(folder, options);
const browser = await chromium.launch(options);
const person = () => browser.newContext({ ignoreHTTPSErrors: !live });
const connected = () => document.querySelector('details.shared-project').textContent.includes('Connected');

/** Draws without a connection, while the other person draws elsewhere. Both strokes have to stay. */
async function drawOffline(owner, guest) {
  await guest.connection(false);
  const before = await picture(guest);
  await guest.draw([150, 300], [450, 300]);
  const alone = await picture(guest);
  assert.notEqual(alone, before, 'the stroke shows without a connection');
  await owner.draw([600, 300], [850, 300]);
  await saved(owner);
  const peer = await picture(owner);
  await guest.connection(true);
  if (!(await guest.evaluate(connected))) await press(guest, 'Reconnect');
  await saved(guest);
  const joined = await same(owner, guest, 'after the outage');
  assert.ok(![alone, peer].includes(joined), 'the strokes of both people are in the picture');
  return joined;
}

try {
  const owner = await open(owned);
  await owner.draw([120, 80], [700, 80]);
  const links = await shareFrom(owner);
  const context = await person();
  let guest = await open(context);
  await join(guest, links.editor, 'Guest');
  const shared = await same(owner, guest, 'after joining');
  await guest.draw([150, 150], [450, 150]);
  await saved(guest);
  const drawn = await same(owner, guest, 'after a stroke of the guest');
  assert.notEqual(drawn, shared, 'the guest draws');
  await owner.draw([600, 150], [850, 150]);
  await saved(owner);
  await same(owner, guest, 'after a stroke of the owner');
  await guest.click('undo');
  await saved(guest);
  const undone = await same(owner, guest, 'after Undo of the guest');
  assert.ok(![shared, drawn].includes(undone), 'Undo of the guest keeps the stroke of the owner');
  said('2 people draw, see equal pixels, and Undo takes back the own stroke only');
  const kept = await drawOffline(owner, guest);
  said('a stroke drawn without a connection joins the stroke of the other person');
  await context.pages().at(-1).close();
  guest = await open(context);
  await saved(guest);
  assert.equal(await picture(guest), kept, 'the reopened tab shows the same room');
  said('a closed and reopened tab is back in the room with equal pixels');
  const viewer = await open(await person());
  await join(viewer, links.viewer, 'Viewer');
  assert.equal(await picture(viewer), kept);
  await assertViewer(viewer);
  said('a viewer sees the same picture and can not change it');
} finally {
  await browser.close();
  await owned.close();
  await stage.close();
}
