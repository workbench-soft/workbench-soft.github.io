import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { openAndroid } from './kinetic-android-driver.ts';
import { TALKBACK, talkbackFinger } from './kinetic-android-talkback-touch.ts';
import { clearUserData, restoreUserData, saveUserData } from './kinetic-android-user-data.ts';
import { design, launchMission } from './kinetic-ios-first-mission.ts';
import { iphonePage } from './kinetic-ios-page.ts';
import { choosePart } from './kinetic-ios-parts-panel.ts';

/** The first mission with TalkBack on: focus with a tap, activate with a double tap. TalkBack goes off at the end. */
const { ANDROID_SERIAL: serial, KINETIC_SCREENSHOT_DIR: shots = '.', ADB: program = 'adb' } = process.env;
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://games.workbench-soft.com';
assert.ok(serial, 'ANDROID_SERIAL names the connected phone');
const shell = async (command: string) =>
  (await promisify(execFile)(program, ['-s', serial, 'shell', command])).stdout.trim();
const NAMES = ['enabled_accessibility_services', 'accessibility_enabled', 'touch_exploration_enabled'];
const before = await Promise.all(NAMES.map((name) => shell('settings get secure ' + name)));
const back = NAMES.map((name, index) =>
  before[index] === 'null' || !before[index]
    ? `settings delete secure ${name}`
    : `settings put secure ${name} '${before[index]}'`,
).join('; ');
const [width, height] = (await shell('wm size'))
  .match(/(\d+)x(\d+)\s*$/)!
  .slice(1)
  .map(Number);

const device = await openAndroid(serial, shots, program);
const finger = await talkbackFinger(serial, program, width, height);
let talking = false;
const spoken = {
  ...device,
  async touch(points: { x: number; y: number }[]) {
    if (!talking) return device.touch(points);
    const ratio = await device.read(() => devicePixelRatio);
    return finger.activate(Math.round(points[0].x * ratio), Math.round(points[0].y * ratio));
  },
};
const page = iphonePage(spoken);
const quiet = async () => {
  await device.front();
  await device.open(origin + '/robots.txt');
  await page.until('quiet page', () => location.pathname === '/robots.txt' && document.readyState === 'complete');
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
  await device.open(origin + '/games/kinetic/?lang=en');
  await page.until('menu', () => !!document.querySelector('[data-menu-mode="campaigns"]'));
  await page.calibrate();
  // The phone switches TalkBack off by itself, even if this computer stops in the middle.
  await shell(`nohup sh -c "sleep 200; ${back}" >/dev/null 2>&1 &`);
  const others = before[0] && before[0] !== 'null' ? before[0] + ':' : '';
  await shell(`settings put secure ${NAMES[0]} '${others}${TALKBACK}'; settings put secure ${NAMES[1]} 1`);
  await delay(6000);
  await device.front();
  talking = true;
  console.log('TALKBACK on, touch exploration', await shell('settings get secure ' + NAMES[2]));
  await launchMission(page, true);
  await device.read(listen);
  const start = await design(page);
  await choosePart(page, 'ramp');
  await page.tap('#place-center');
  await delay(1200);
  const placed = await design(page);
  assert.equal(placed.parts.length, start.parts.length + 1, 'TalkBack places a part');
  await page.tap('#part-context-rotate-right');
  await delay(1200);
  assert.notEqual((await design(page)).angle, placed.angle, 'TalkBack turns the part');
  await page.tap('#play');
  await delay(1500);
  await page.until('the end of the run', () => document.getElementById('mode')?.textContent !== 'RUNNING');
  console.log('TALKBACK said', JSON.stringify(await device.read(() => (globalThis as { said?: string[] }).said)));
  await device.shot('talkback');
  console.log('PASS first mission with TalkBack');
} finally {
  await shell(back);
  finger.close();
  await delay(1500);
  await quiet();
  console.log('TALKBACK restored', await device.read(restoreUserData));
  await device.close();
}
