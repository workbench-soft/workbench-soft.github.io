import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { openAndroid } from './kinetic-android-driver.ts';
import { talkbackSwitch } from './kinetic-android-talkback-switch.ts';
import { talkbackFinger } from './kinetic-android-talkback-touch.ts';
import { clearUserData, restoreUserData, saveUserData } from './kinetic-android-user-data.ts';
import { design, launchMission } from './kinetic-ios-first-mission.ts';
import { iphonePage } from './kinetic-ios-page.ts';
import { choosePart } from './kinetic-ios-parts-panel.ts';

/** The first mission with TalkBack on: focus with a tap, activate with a double tap. TalkBack goes off at the end. */
const { ANDROID_SERIAL: serial, KINETIC_SCREENSHOT_DIR: shots = '.', ADB: program = 'adb' } = process.env;
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://games.workbench-soft.com';
assert.ok(serial, 'ANDROID_SERIAL names the connected phone');
const screenReader = await talkbackSwitch(serial, program);
const { shell, width, height } = screenReader;
const glass = (name: string) => screenReader.glass(`${shots}/${name}.png`);
const device = await openAndroid(serial, shots, program);
const finger = await talkbackFinger(serial, program, width, height);
let talking = false;
let touches = 0;
const spoken = {
  ...device,
  async touch(points: { x: number; y: number }[]) {
    if (!talking) return device.touch(points);
    const ratio = await device.read(() => devicePixelRatio);
    return finger.activate(Math.round(points[0].x * ratio), Math.round(points[0].y * ratio), () =>
      glass('talkback-focus-' + ++touches),
    );
  },
};
const page = iphonePage(spoken);
const quiet = async () => {
  await device.front();
  await device.open(origin + '/robots.txt');
  await page.until('quiet page', () => location.pathname === '/robots.txt' && document.readyState === 'complete');
};
const menu = async () => {
  await device.open(origin + '/games/kinetic/?lang=en');
  await page.until('menu', () => !!document.querySelector('[data-menu-mode="campaigns"]'));
};
/** What the page announces by itself, in order. TalkBack reads the same live regions. */
const listen = () => {
  const said: string[] = ((globalThis as { said?: string[] }).said = []);
  const live = '[aria-live]:not([aria-live="off"]), output, [role="status"], [role="alert"]';
  new MutationObserver((changes) => {
    for (const { target } of changes) {
      const text = (target instanceof Element ? target : target.parentElement)?.closest(live)?.textContent?.trim();
      if (text && said.at(-1) !== text) said.push(text);
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
};

try {
  await quiet();
  console.log('TALKBACK saved', await device.read(saveUserData));
  await device.read(clearUserData);
  await menu();
  await page.calibrate();
  await screenReader.on();
  await delay(8000);
  await device.front();
  // Chrome lists the controls for a screen reader only in a page that opens after TalkBack is on.
  await menu();
  await finger.rest(width / 2, Math.round(height * 0.8));
  await delay(3000);
  talking = true;
  console.log('TALKBACK on, touch exploration', await shell('settings get secure touch_exploration_enabled'));
  await glass('talkback-on');
  await launchMission(page, true);
  await device.read(listen);
  const start = await design(page);
  await choosePart(page, 'ramp');
  await page.tap('#toggle-inspector');
  await page.tap('#place-center');
  await delay(1200);
  const placed = await design(page);
  assert.equal(placed.parts.length, start.parts.length + 1, 'TalkBack places a part');
  await page.tap('#close-inspector');
  await page.tap('#part-context-rotate-right');
  await delay(1200);
  assert.notEqual((await design(page)).angle, placed.angle, 'TalkBack turns the part');
  await page.tap('#play');
  await delay(1500);
  await page.until('the end of the run', () => document.getElementById('mode')?.textContent !== 'RUNNING');
  console.log('TALKBACK said', JSON.stringify(await device.read(() => (globalThis as { said?: string[] }).said)));
  await glass('talkback-end');
  console.log('PASS first mission with TalkBack');
} catch (error) {
  await glass('talkback-failed');
  throw error;
} finally {
  await screenReader.off();
  finger.close();
  await delay(1500);
  await quiet();
  console.log('TALKBACK restored', await device.read(restoreUserData));
  await device.close();
}
