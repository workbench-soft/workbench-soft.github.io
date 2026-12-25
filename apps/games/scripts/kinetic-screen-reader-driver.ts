import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import type { Page } from 'playwright';

type Capture = { capture: true; captureOptions?: { initialTimeout: number } };
type Guidepup = {
  start(options: Capture): Promise<void>;
  stop(): Promise<void>;
  press(key: string, options: Capture): Promise<void>;
  spokenPhraseLog(): Promise<string[]>;
  itemText(): Promise<string>;
};
export type Reader = {
  /** Speech counts until one second of silence. `wait` is how long the first word may take. */
  press(key: string, wait?: number): Promise<void>;
  /** Everything said since the last question. */
  said(): Promise<string>;
  stop(): Promise<void>;
};

/** NVDA or VoiceOver through Guidepup, which the workflow installs outside this package. Without a name, keys only. */
export async function screenReader(name: string | undefined, page: Page): Promise<Reader> {
  if (!name)
    return { press: (key) => page.keyboard.press(key), said: async () => '', stop: async () => page.context().close() };
  const load = createRequire(process.env.GUIDEPUP_DIR + '/package.json');
  const reader = (load('@guidepup/guidepup') as Record<string, Guidepup>)[name];
  await reader.start({ capture: true });
  await page.bringToFront();
  await delay(3000);
  let heard = 0;
  return {
    async press(key, wait = 1000) {
      const send = () => reader.press(key, { capture: true, captureOptions: { initialTimeout: wait } });
      // macOS sometimes drops its key service. The key was not sent then, so it is safe to send it again.
      await send().catch((error: Error) => {
        if (!String(error.cause).includes('(-609)')) throw error;
        return delay(2000).then(send);
      });
    },
    async said() {
      const log = await reader.spokenPhraseLog();
      const fresh = log.slice(heard);
      heard = log.length;
      // VoiceOver's own hint can be all that was caught. The item under its cursor holds the name it says first.
      if (name === 'voiceOver') fresh.push('item: ' + (await reader.itemText()));
      return fresh.join(' | ');
    },
    stop: () => reader.stop(),
  };
}

/** Start one control earlier and press Tab, so the reader moves on its own and says where it is. */
export async function reach(page: Page, reader: Reader, selector: string) {
  const control = page.locator(selector).first();
  await control.waitFor();
  await control.evaluate((target) => {
    const stops = 'button, input, select, textarea, summary, a[href], [tabindex]:not([tabindex="-1"])';
    const reachable = [...document.querySelectorAll<HTMLElement>(stops)].filter(
      (item) => item.checkVisibility() && item.tabIndex >= 0 && !item.matches(':disabled'),
    );
    reachable[Math.max(0, reachable.indexOf(target as HTMLElement) - 1)].focus();
  });
  await reader.said();
  for (let turn = 0; turn < 6; turn++) {
    if (await control.evaluate((target) => target === document.activeElement)) return control;
    await reader.press('Tab');
  }
  throw new Error('Tab does not reach ' + selector);
}
