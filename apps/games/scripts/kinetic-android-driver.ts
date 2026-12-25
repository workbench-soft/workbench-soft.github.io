import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { chromeTab } from './kinetic-android-tab.ts';
import type { Device } from './kinetic-ios-driver.ts';

const run = promisify(execFile);
const CHROME = 'com.android.chrome/com.google.android.apps.chrome.Main';
const ROTATION = ['accelerometer_rotation', 'user_rotation'];

export type AndroidDevice = Device & {
  back(): Promise<void>;
  front(): Promise<void>;
  cdp(method: string, params: object): Promise<unknown>;
};

/** Chrome on a connected Android phone. Touches, keys and app switches go through the system, not the page. */
export async function openAndroid(serial: string, shots: string, program = 'adb'): Promise<AndroidDevice> {
  const adb = async (...args: string[]) =>
    (await run(program, ['-s', serial, ...args], { maxBuffer: 2 ** 26 })).stdout.trim();
  const shell = (...args: string[]) => adb('shell', ...args);
  await shell('am', 'start', '-n', CHROME);
  await delay(1500);
  const port = await adb('forward', 'tcp:0', 'localabstract:chrome_devtools_remote');
  const rotation = await Promise.all(ROTATION.map((name) => shell('settings', 'get', 'system', name)));
  const tab = await chromeTab(Number(port));
  /** Bring Chrome back when something else is on the screen. A hidden page does not answer. */
  async function front() {
    for (let turn = 0; turn < 5; turn++) {
      const focus = (await shell('dumpsys', 'window')).match(/mCurrentFocus=.*/)?.[0] ?? '';
      if (focus.includes('com.android.chrome')) return;
      console.log('ANDROID in front:', focus.split(' ').at(-1));
      await shell('am', 'start', '-n', CHROME);
      await delay(1500);
    }
    throw new Error('Chrome does not come to the front');
  }
  const read: Device['read'] = (fn, ...args) => tab.evaluate(`(${fn})(...${JSON.stringify(args)})`);
  const pixels = async (points: { x: number; y: number }[]) => {
    const ratio = await read(() => devicePixelRatio / window.visualViewport!.scale);
    return points.flatMap(({ x, y }) => [String(Math.round(x * ratio)), String(Math.round(y * ratio))]);
  };
  return {
    read,
    open: (url) => tab.open(url),
    cdp: tab.cdp,
    async touch(points) {
      const path = await pixels(points.length > 1 ? [points[0], points.at(-1)!] : points);
      if (points.length > 1) await shell('input', 'swipe', ...path, '700');
      else await shell('input', 'tap', ...path);
    },
    async rotate(landscape) {
      await shell('settings', 'put', 'system', 'accelerometer_rotation', '0');
      await shell('settings', 'put', 'system', 'user_rotation', landscape ? '1' : '0');
      await delay(2000);
    },
    async leaveAndReturn() {
      await shell('input', 'keyevent', 'KEYCODE_HOME');
      await delay(4000);
      await front();
    },
    front,
    async back() {
      await shell('input', 'keyevent', 'KEYCODE_BACK');
      await delay(1200);
    },
    keyboardShown: async () => (await shell('dumpsys', 'input_method')).includes('mInputShown=true'),
    async type(text) {
      await shell('input', 'text', text);
    },
    async shot(name) {
      await writeFile(`${shots}/${name}.png`, await tab.picture());
    },
    async close() {
      await tab.close();
      for (const [index, name] of ROTATION.entries()) await shell('settings', 'put', 'system', name, rotation[index]);
      await adb('forward', '--remove', 'tcp:' + port);
    },
  };
}
