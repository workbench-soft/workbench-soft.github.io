import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join as path } from 'node:path';
import { watchHands } from './paint-android-hands.mjs';
import { picture, same, saved } from './paint-two-device-page.mjs';
import { startStage } from './paint-two-device-stage.mjs';
import { healPhoneNetwork, surviveLostChange } from './paint-two-device-network.mjs';
import { openPc, openPhone } from './paint-two-device-open.mjs';
import { openStandIn } from './paint-two-device-stand-in.mjs';
import * as steps from './paint-two-device-steps.mjs';

// A version 3 room between this PC and the Android phone on USB. The room service runs here and starts empty.
const { chromium } = createRequire(path(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const stage = await startStage();
const browser = await chromium.launch({ channel: 'chrome' });
const standIn = process.env.PAINT_TWO_DEVICE_STAND_IN === '1';
if (standIn) console.log('A second browser of this PC stands in for the phone.');
const hands = standIn ? { count: () => 0, stop() {} } : await watchHands();
const said = (text) => console.log(`passed: ${text}`);
let phone;
let owner;
try {
  owner = await openPc(browser, stage.url);
  phone = standIn ? await openStandIn(chromium, stage) : await openPhone(stage);
  await owner.draw([120, 80], [700, 80]);
  const links = await steps.shareFrom(owner);
  await steps.join(phone, links.editor, 'Phone');
  await steps.editTogether(owner, phone);
  said('both devices draw, the PC corrects, each Undo takes back its own step');
  await healPhoneNetwork(owner, phone);
  said('the phone draws and undoes without a connection, and connects again by itself');
  const kept = await surviveLostChange(owner, phone);
  said('a stroke that was lost on its way survives a killed tab and joins the stroke of the PC');
  await steps.replaceVersion(owner, 'Save a checkpoint', 'Save checkpoint and reset undo history');
  await steps.openCurrent(phone);
  await phone.draw([200, 250], [800, 250]);
  await saved(phone);
  assert.notEqual(await same(owner, phone, 'after the checkpoint'), kept);
  await steps.replaceVersion(phone, 'Restore this version', 'Replace shared artwork');
  await steps.openCurrent(owner);
  assert.equal(await same(owner, phone, 'after the restore'), kept);
  said('the phone restores the checkpoint of the PC with equal pixels');
  await owner.close();
  await stage.restart();
  const viewer = await openPc(browser, stage.url);
  await steps.join(viewer, links.viewer, 'Viewer');
  assert.equal(await picture(viewer), kept, 'the restarted service kept the picture');
  await steps.assertViewer(viewer);
  said('after a restart of the service a viewer sees the same picture and can not change it');
  assert.deepEqual(phone.errors, []);
} catch (error) {
  for (const [name, device] of Object.entries({ PC: owner, phone })) {
    const shown = await device
      ?.evaluate(() => {
        const dialogs = [...document.querySelectorAll('[role=dialog], dialog[open]')].filter((item) =>
          item.checkVisibility(),
        );
        const texts = [...dialogs, document.querySelector('#status'), document.querySelector('details.shared-project')];
        return [window.paintEvents, window.paintTap, ...texts.map((item) => item?.textContent.trim().slice(0, 200))];
      })
      .catch(String);
    console.log(name, 'shows', JSON.stringify(shown));
  }
  if (!hands.count()) throw error;
  throw new Error(`Someone touched the phone ${hands.count()} times. Run the check again.`, { cause: error });
} finally {
  hands.stop();
  await phone?.close();
  await browser.close();
  await stage.close();
}
