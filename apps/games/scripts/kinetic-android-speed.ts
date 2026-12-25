// oxlint-disable unicorn/consistent-function-scoping -- the recorder is sent to the page as text, so its helpers must be inside.
import { setTimeout as delay } from 'node:timers/promises';
import type { AndroidDevice } from './kinetic-android-driver.ts';
import type { IphonePage } from './kinetic-ios-page.ts';

type Marks = { usable: number | null; lcp: number; cls: number; responses: number[] };
declare global {
  var phoneMarks: Marks;
}

/** Runs before the page's own code: when the page is usable, its largest paint, its jumps and its answer to a finger. */
function record() {
  const marks: Marks = { usable: null, lcp: 0, cls: 0, responses: [] };
  globalThis.phoneMarks = marks;
  type Shift = PerformanceEntry & { value: number; hadRecentInput: boolean };
  const watch = (type: string, use: (entry: PerformanceEntry) => void) =>
    new PerformanceObserver((list) => list.getEntries().forEach(use)).observe({ type, buffered: true });
  watch('largest-contentful-paint', (entry) => (marks.lcp = Math.round(entry.startTime)));
  watch('layout-shift', (entry) => {
    if (!(entry as Shift).hadRecentInput) marks.cls += (entry as Shift).value;
  });
  const look = () => {
    const play = document.querySelector<HTMLButtonElement>('#play');
    const ready = play ? !play.disabled && document.getElementById('mode')?.textContent === 'EDIT' : false;
    const menu = document.querySelector<HTMLButtonElement>('[data-menu-mode="campaigns"]');
    if (ready || (menu && !menu.disabled)) marks.usable = Math.round(performance.now());
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
  addEventListener(
    'pointermove',
    ({ timeStamp }) =>
      requestAnimationFrame(() => {
        // The message arrives after the frame is painted.
        const { port1, port2 } = new MessageChannel();
        port1.addEventListener('message', () => marks.responses.push(performance.now() - timeStamp));
        port1.start();
        port2.postMessage(0);
      }),
    { capture: true, passive: true },
  );
}

export const recordSpeed = (device: AndroidDevice) =>
  device.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${record})()` });

/** Chrome's own "Fast 4G" profile, with nothing taken from the cache. */
async function cold4g(device: AndroidDevice, on: boolean) {
  await device.cdp('Network.enable', {});
  await device.cdp('Network.setCacheDisabled', { cacheDisabled: on });
  await device.cdp('Network.setBypassServiceWorker', { bypass: on });
  const slow = { offline: false, latency: 165, downloadThroughput: 1_012_500, uploadThroughput: 168_750 };
  const free = { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 };
  await device.cdp('Network.emulateNetworkConditions', on ? slow : free);
}

/** Three cold and three warm starts of one address. */
export async function startup(page: IphonePage, device: AndroidDevice, name: string, url: string) {
  for (const cold of [true, false]) {
    await cold4g(device, cold);
    const usable: number[] = [];
    const lcp: number[] = [];
    let cls = 0;
    for (let turn = 0; turn < 3; turn++) {
      await device.open('about:blank');
      await delay(500);
      await device.open(url);
      await page.until(name + ' is usable', () => !!globalThis.phoneMarks?.usable && location.protocol !== 'about:');
      await delay(1000);
      const marks = await device.read(() => globalThis.phoneMarks);
      usable.push(marks.usable!);
      lcp.push(marks.lcp);
      cls = Math.max(cls, marks.cls);
    }
    console.log('ANDROID start', name, cold ? 'cold on 4G' : 'warm', JSON.stringify({ usable, lcp, cls }));
  }
}

/** Drag across the board and time every move from the finger to the painted frame. */
export async function dragResponse(page: IphonePage, name: string) {
  await page.device.read(() => void (globalThis.phoneMarks.responses.length = 0));
  const box = await page.device.read(
    () => document.getElementById('board')!.getBoundingClientRect().toJSON() as DOMRect,
  );
  const y = box.y + box.height * 0.55;
  for (const [from, to] of [
    [0.25, 0.75],
    [0.75, 0.25],
    [0.25, 0.75],
  ])
    await page.touch([
      { x: box.x + box.width * from, y },
      { x: box.x + box.width * to, y },
    ]);
  const times = (await page.device.read(() => globalThis.phoneMarks.responses)).toSorted((a, b) => a - b);
  const at = (part: number) => Number(times[Math.floor((times.length - 1) * part)]?.toFixed(1));
  console.log('ANDROID drag', name, JSON.stringify({ moves: times.length, median: at(0.5), p95: at(0.95) }));
}
