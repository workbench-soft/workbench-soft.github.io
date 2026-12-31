import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pageInput } from './paint-safari-input.mjs';
import { locate } from './paint-safari-locator.mjs';
import { callPage } from './paint-safari-session.mjs';
import { clearStorage, watchPage } from './paint-safari-watch.mjs';

/** A page with the Playwright calls of the pixel checks. Each new page starts with empty storage. */
export function openPage(session, options) {
  const heard = [];
  const scripts = [];
  const call = (work, ...args) => callPage(session, work, args);
  const report = async () => {
    const errors = await call(() => (window.paintErrors ?? []).splice(0)).catch(() => []);
    for (const message of errors) for (const listener of heard) listener(new Error(message));
  };
  const visit = async (url) => {
    await session.post('/url', { url });
    await call(watchPage);
    for (const script of scripts) await call(script);
  };
  const waitForFunction = async (work, arg, { timeout = 60_000 } = {}) => {
    // The answer can be an element, which can't leave the page.
    const holds = `async (arg) => !!(await (${work})(arg))`;
    for (const end = Date.now() + timeout; Date.now() < end; await delay(50)) if (await call(holds, arg)) return;
    throw new Error(`The page did not reach ${work}`);
  };
  const input = pageInput(session, options);
  const tap = async ([x, y]) => {
    await input.mouse.move(x, y);
    await input.mouse.down();
    await input.mouse.up();
  };
  const page = {
    session,
    call,
    ...input,
    tap: options.pointer === 'touch' ? tap : undefined,
    locator: (css, { hasText } = {}) => locate(page, [{ css, text: hasText }]),
    getByRole: (role, { name, exact } = {}) => locate(page, [{ role, title: name, exact }]),
    getByLabel: (name) => locate(page, [{ role: 'field', title: name }]),
    // WebDriver has no script before the page starts, so this one runs right after the page has loaded.
    addInitScript: (script) => scripts.push(script),
    on: (event, listener) => event === 'pageerror' && heard.push(listener),
    evaluate: call,
    title: () => session.get('/title'),
    waitForFunction,
    open: visit,
    async goto(url) {
      await visit(new URL('icon.svg', url).href);
      await call(clearStorage);
      await visit(url);
    },
    async reload() {
      await report();
      await session.post('/refresh');
      await call(watchPage);
    },
    async waitForEvent(event) {
      if (event !== 'download') throw new Error('Only downloads are watched.');
      await waitForFunction(() => window.paintFiles.length > 0);
      const { name, bytes } = await call(() => window.paintFiles.shift());
      const path = join(await mkdtemp(join(tmpdir(), 'paint-safari-')), name.replaceAll('/', '-'));
      await writeFile(path, Buffer.from(bytes, 'base64'));
      return { path: async () => path };
    },
    async close() {
      await report();
      await session.post('/url', { url: 'about:blank' });
    },
  };
  return page;
}
