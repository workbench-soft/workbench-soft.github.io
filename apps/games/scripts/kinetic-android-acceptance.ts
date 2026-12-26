import assert from 'node:assert/strict';
import { openAndroid } from './kinetic-android-driver.ts';
import { spatialTouch } from './kinetic-android-fingers.ts';
import { busyRun } from './kinetic-android-frames.ts';
import { recordSpeed, startup } from './kinetic-android-speed.ts';
import { clearUserData, restoreUserData, saveUserData } from './kinetic-android-user-data.ts';
import { iphoneAcceptance } from './kinetic-ios-acceptance.ts';
import { iphonePage } from './kinetic-ios-page.ts';

const { ANDROID_SERIAL, KINETIC_SCREENSHOT_DIR = '.', ADB = 'adb' } = process.env;
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://games.workbench-soft.com';
assert.ok(ANDROID_SERIAL, 'ANDROID_SERIAL names the connected phone');

/** The iPhone steps, the Back button and the frame rate on a real Android phone. The person's Kinetic data comes back. */
const device = await openAndroid(ANDROID_SERIAL, KINETIC_SCREENSHOT_DIR, ADB);
const page = iphonePage(device);
const failed: string[] = [];
/** A pattern for the names of the steps to run, such as `240 parts` or `launch|keyboard`. */
const only = new RegExp(process.env.KINETIC_STEPS ?? '');

async function step(name: string, run: () => Promise<unknown>) {
  if (!only.test(name)) return;
  try {
    await run();
    console.log('PASS', name);
  } catch (error) {
    failed.push(name);
    console.error('FAIL', name, error);
    await device.shot('failed-' + name.replaceAll(' ', '-')).catch(() => undefined);
  }
}

// A plain page of the same site. No Kinetic code runs there, so nothing writes while the data is copied.
async function quietPage() {
  await device.front();
  await device.open(origin + '/robots.txt');
  await page.until('quiet page', () => location.pathname === '/robots.txt' && document.readyState === 'complete');
}

async function menu() {
  await device.front();
  await device.open(origin + '/games/kinetic/?lang=en');
  await page.until('menu', () => !!document.querySelector('[data-menu-mode="campaigns"]'));
  await page.calibrate();
}

try {
  await quietPage();
  console.log('ANDROID saved', await device.read(saveUserData));
  await device.read(clearUserData);
  await iphoneAcceptance(device, origin, only).catch((error: Error) => failed.push(error.message));
  await device.rotate(false);
  await recordSpeed(device);
  await step('start on 4G', async () => {
    await startup(page, device, 'menu', origin + '/games/kinetic/?lang=en');
    await device.read(() => void Object.defineProperty(navigator, 'onLine', { get: () => false }));
    await page.calibrate();
    await page.tap('[data-menu-mode="workshop"]');
    await page.until('project', () => new URL(location.href).searchParams.has('draft'));
    await startup(page, device, 'local workshop', await device.read(() => location.href));
  });
  await step('Back', async () => {
    await menu();
    await page.tap('[data-menu-mode="campaigns"]');
    await page.until('campaigns', () => !!document.querySelector('[data-campaign-series]'));
    await device.back();
    await page.until(
      'menu after Back',
      () => !!document.querySelector('[data-menu-mode="campaigns"]')?.checkVisibility(),
    );
  });
  await step('fingers in 3D', async () => {
    await menu();
    await spatialTouch(page, device);
  });
  for (const mode of ['workshop', 'workshop3d'] as const)
    await step(mode + ' with 240 parts', async () => {
      await menu();
      const { fps } = await busyRun(page, mode);
      assert.ok(fps >= 30, `${fps} FPS`);
    });
} finally {
  await quietPage();
  console.log('ANDROID restored', await device.read(restoreUserData));
  await device.close();
}
assert.deepEqual(failed, [], 'Every phone step passes');
