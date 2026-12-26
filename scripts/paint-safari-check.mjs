import { startPaintServer } from './paint-browser-server.mjs';
import { launchSafari } from './paint-safari-browser.mjs';
import { openEditor } from './paint-safari-tab.mjs';
const { server, url } = await startPaintServer();
const browser = await launchSafari(process.argv[2]);
const { page } = await openEditor(browser, url);
await page.evaluate(() => { window.ev = []; for (const t of ['keydown', 'keyup']) addEventListener(t, (e) => window.ev.push([t, e.key, e.code, e.shiftKey, e.ctrlKey, e.metaKey, e.target.id]), true); });
const act = (actions) => page.session.post('/actions', { actions: [{ type: 'key', id: 'k', actions }] });
const S = '\uE008', M = '\uE03D', C = '\uE009', R = '\uE014', d = (value) => ({ type: 'keyDown', value }), u = (value) => ({ type: 'keyUp', value }), p = { type: 'pause', duration: 50 };
for (const [name, run] of Object.entries({
  plain: () => act([d(R), u(R)]), bracket: () => act([d(']'), u(']')]),
  shift: () => act([d(S), d(R), u(R), u(S)]), shiftPause: () => act([d(S), p, d(R), p, u(R), p, u(S)]),
  shiftSplit: async () => { await act([d(S)]); await act([d(R)]); await act([u(R)]); await act([u(S)]); },
  control: () => act([d(C), d(R), u(R), u(C)]), meta: () => act([d(M), d(R), u(R), u(M)]), metaZ: () => act([d(M), d('z'), u('z'), u(M)]), controlShift: () => act([d(C), d(S), d(R), u(R), u(S), u(C)]),
})) {
  await page.locator('#stage').focus();
  await run().catch((e) => console.log('KEYS', name, e.message.slice(0, 200)));
  console.log('KEYS', name, JSON.stringify(await page.evaluate(() => window.ev.splice(0))));
}
await browser.close(); server.close();
