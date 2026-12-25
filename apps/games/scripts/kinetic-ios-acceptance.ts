import assert from 'node:assert/strict';
import { openIphone, type Device } from './kinetic-ios-driver.ts';
import { editMission, launchMission } from './kinetic-ios-first-mission.ts';
import { appSwitch, browserBars, mainControls } from './kinetic-ios-interruptions.ts';
import { partsSearch } from './kinetic-ios-parts-search.ts';
import { iphonePage } from './kinetic-ios-page.ts';

/** KUX07 to KUX10 in real Mobile Safari. A failed step is recorded, and the next one still runs. */
export async function iphoneAcceptance(device: Device, origin: string) {
  const page = iphonePage(device);
  const failed: string[] = [];
  const step = async (name: string, run: () => Promise<void>) => {
    const started = performance.now();
    try {
      // A failed step can leave the keyboard open.
      await device.read(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.calibrate();
      await run();
      console.log(`PASS ${name} ${Math.round(performance.now() - started)}ms`);
    } catch (error) {
      failed.push(name);
      console.error(`FAIL ${name}:`, error);
      await device.shot('failed-' + name.replaceAll(' ', '-')).catch(() => undefined);
    }
  };
  const menu = async () => {
    await device.open(origin + '/games/kinetic/?lang=en');
    await page.until('menu', () => !!document.querySelector('[data-menu-mode="campaigns"]'));
  };
  await menu();
  await device.shot('menu');
  await device.rotate(true);
  await step('browser bars', () => browserBars(page));
  await device.rotate(false);
  await step('launch', () => launchMission(page, false));
  for (const name of ['portrait', 'landscape']) {
    await device.rotate(name === 'landscape');
    await step(name + ' controls', () => mainControls(page));
    await device.shot(name + '-board');
    await step(name + ' editing', () => editMission(page, name));
    await step(name + ' app switch', () => appSwitch(page, name, false));
    await step(name + ' keyboard', () => partsSearch(page, name));
  }
  await device.rotate(false);
  await step('back to portrait', () => mainControls(page));
  await menu();
  await step('local launch', () => launchMission(page, true));
  await step('local app switch', () => appSwitch(page, 'local', true));
  assert.deepEqual(failed, [], 'Every iPhone step passes');
}

if (import.meta.main) {
  const { APPIUM_SERVER = 'http://127.0.0.1:4723', KINETIC_TEST_ORIGIN = 'http://127.0.0.1:8787' } = process.env;
  const { SIM_UDID, KINETIC_SCREENSHOT_DIR = '.' } = process.env;
  assert.ok(SIM_UDID, 'SIM_UDID names a booted simulator');
  const device = await openIphone(APPIUM_SERVER, SIM_UDID, KINETIC_SCREENSHOT_DIR);
  try {
    await iphoneAcceptance(device, KINETIC_TEST_ORIGIN);
  } finally {
    await device.close();
  }
}
