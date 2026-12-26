import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pageInput } from './paint-safari-input.mjs';
import { locate } from './paint-safari-locator.mjs';
import { callPage } from './paint-safari-session.mjs';

/** Runs in the page: keeps uncaught errors, and the files that the page hands over to save. */
function watchPage() {
  window.paintErrors ??= [];
  if (window.paintFiles) return;
  window.paintFiles = [];
  addEventListener('error', ({ message }) => window.paintErrors.push(message));
  addEventListener('unhandledrejection', ({ reason }) => window.paintErrors.push(String(reason)));
  const native = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return native.call(this);
    const name = this.download;
    const read = async () => new Uint8Array(await (await fetch(this.href)).arrayBuffer());
    window.paintFiles.push(
      read().then((bytes) => {
        let text = '';
        for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return { name, bytes: btoa(text) };
      }),
    );
  };
}

async function clearStorage() {
  localStorage.clear();
  sessionStorage.clear();
  const wipe = ({ name }) =>
    new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
    });
  await Promise.all((await indexedDB.databases()).map(wipe));
}

/** A page with the Playwright calls of the pixel checks. Each new page starts with empty storage. */
export function openPage(session, options) {
  const heard = [];
  const call = (work, ...args) => callPage(session, work, args);
  const report = async () => {
    const errors = await call(() => (window.paintErrors ?? []).splice(0)).catch(() => []);
    for (const message of errors) for (const listener of heard) listener(new Error(message));
  };
  const visit = async (url) => {
    await session.post('/url', { url });
    await call(watchPage);
  };
  const waitForFunction = async (work, arg, { timeout = 60_000 } = {}) => {
    // The answer can be an element, which can't leave the page.
    const holds = `async (arg) => !!(await (${work})(arg))`;
    for (const end = Date.now() + timeout; Date.now() < end; await delay(50)) if (await call(holds, arg)) return;
    throw new Error(`The page did not reach ${work}`);
  };
  const page = {
    session,
    call,
    ...pageInput(session, options),
    locator: (css, { hasText } = {}) => locate(page, [{ css, text: hasText }]),
    getByRole: (role, { name, exact } = {}) => locate(page, [{ role, title: name, exact }]),
    on: (event, listener) => event === 'pageerror' && heard.push(listener),
    evaluate: call,
    title: () => session.get('/title'),
    waitForFunction,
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
