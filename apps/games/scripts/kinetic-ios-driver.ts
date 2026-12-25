import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { capabilities } from './kinetic-ios-capabilities.ts';

type Json = Record<string, unknown>;

/** What the iPhone scenario needs from a device. Points are screen points, not page pixels. */
export type Device = {
  read<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<Awaited<T>>;
  open(url: string): Promise<void>;
  touch(points: { x: number; y: number }[], holdMs?: number): Promise<void>;
  rotate(landscape: boolean): Promise<void>;
  leaveAndReturn(): Promise<void>;
  keyboardShown(): Promise<boolean>;
  type(text: string): Promise<void>;
  shot(name: string): Promise<void>;
  close(): Promise<void>;
};

async function call<T>(url: string, method: string, body?: Json): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(290_000),
  });
  const { value } = (await response.json()) as { value: T & { error?: string; message?: string } };
  if (!response.ok) throw new Error(`${method} ${new URL(url).pathname}: ${value?.error} ${value?.message}`);
  return value;
}

const move = (point: { x: number; y: number }, duration: number) => ({ type: 'pointerMove', duration, ...point });

/** Mobile Safari on a booted simulator, through a local Appium server and its XCUITest driver. */
export async function openIphone(server: string, udid: string, shots: string): Promise<Device> {
  const { sessionId } = await call<{ sessionId: string }>(server + '/session', 'POST', {
    capabilities: { alwaysMatch: capabilities(udid) },
  });
  const base = `${server}/session/${sessionId}`;
  const post = <T>(path: string, body: Json) => call<T>(base + path, 'POST', body);
  const mobile = (name: string, args: Json) => post('/execute/sync', { script: 'mobile: ' + name, args: [args] });
  return {
    async read(fn, ...args) {
      const script = `const done = arguments[arguments.length - 1];
        Promise.resolve().then(() => (${fn})(...Array.from(arguments).slice(0, -1)))
          .then((value) => done({ value }), (error) => done({ error: String(error) }));`;
      for (let attempt = 1; ; attempt++) {
        const result = await post<{ value: never; error?: unknown }>('/execute/async', { script, args });
        if (result.error === undefined) return result.value;
        const reason = JSON.stringify(result.error);
        // A string comes from the page. An object is the driver losing a page that loads on a slow Mac.
        if (typeof result.error === 'string' || attempt === 3) throw new Error(reason);
        console.log('IOS read again:', reason.slice(0, 200));
        await delay(2000);
      }
    },
    async open(url) {
      await post('/url', { url });
    },
    async touch([first, ...rest], holdMs = 60) {
      const actions = [
        move(first, 0),
        { type: 'pointerDown', button: 0 },
        { type: 'pause', duration: holdMs },
        ...rest.map((point) => move(point, 250)),
        ...(rest.length ? [{ type: 'pause', duration: 150 }] : []),
        { type: 'pointerUp', button: 0 },
      ];
      await post('/actions', {
        actions: [{ type: 'pointer', id: 'finger', parameters: { pointerType: 'touch' }, actions }],
      });
    },
    async rotate(landscape) {
      await post('/orientation', { orientation: landscape ? 'LANDSCAPE' : 'PORTRAIT' });
      await delay(1500);
    },
    async leaveAndReturn() {
      // Home leaves Safari at once. Another app can take longer to open than the run lasts.
      await mobile('pressButton', { name: 'home' });
      await mobile('activateApp', { bundleId: 'com.apple.Preferences' }).catch((error: Error) =>
        console.log('IOS app switch stayed on the home screen:', error.message.slice(0, 200)),
      );
      await delay(4000);
      await mobile('activateApp', { bundleId: 'com.apple.mobilesafari' });
      await delay(1500);
    },
    keyboardShown: () => call<boolean>(base + '/appium/device/is_keyboard_shown', 'GET'),
    async type(text) {
      await mobile('keys', { keys: Array.from(text) });
    },
    async shot(name) {
      await writeFile(`${shots}/${name}.png`, Buffer.from(await call<string>(base + '/screenshot', 'GET'), 'base64'));
    },
    close: () => call(base, 'DELETE'),
  };
}
