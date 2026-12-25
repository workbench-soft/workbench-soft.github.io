import { phoneInput } from './paint-android-input.mjs';
import { openPhoneTab } from './paint-android-tab.mjs';
import { drag } from './paint-browser-move.mjs';
import { phoneServicePort, servicePort } from './paint-two-device-stage.mjs';

const editor = () => !!document.querySelector('#layerList .layer-row');

export async function openPc(browser, url) {
  const page = await (await browser.newContext({ ignoreHTTPSErrors: true })).newPage();
  await page.goto(url);
  const until = (check, label, value) =>
    page.waitForFunction(check, value, { timeout: 60_000, polling: 200 }).catch((cause) => {
      throw new Error(`The PC did not reach: ${label}`, { cause });
    });
  await until(editor, 'the editor');
  const draw = async ([x, y], [toX, toY]) => {
    await page.locator('[data-tool="brush"]').click();
    await drag(page, { x, y }, { x: toX, y: toY });
  };
  return { evaluate: (work, value) => page.evaluate(work, value), until, draw, close: () => page.context().close() };
}

export async function openPhone({ url, phoneNetwork, loseNextChange }) {
  const tab = await openPhoneTab(url);
  let input;
  const load = async (address = url) => {
    await tab.send('Security.setIgnoreCertificateErrors', { ignore: true });
    await tab.send('Page.navigate', { url: 'about:blank' });
    await tab.wait(500);
    await tab.send('Page.navigate', { url: address });
    await tab.until(editor, 'the editor');
    await tab.wait(1000);
    input = await phoneInput(tab);
  };
  const kill = () => (tab.send('Page.crash').catch(() => {}), tab.wait(1500));
  const history = async (id) => {
    await tab.evaluate((name) => document.getElementById(name).click(), id);
    await tab.wait(500);
  };
  const draw = async (from, to) => {
    await tab.evaluate(() => document.querySelector('[data-tool="brush"]').click());
    await input.stroke('touchscreen', from, to);
  };
  const forget = () =>
    tab.send('Storage.clearDataForOrigin', { origin: new URL(url).origin, storageTypes: 'indexeddb,local_storage' });
  const close = async () => (
    await forget().catch(() => {}),
    await tab.cable(false, servicePort).catch(() => {}),
    tab.close()
  );
  await tab.cable(true, servicePort, phoneServicePort);
  // The service starts empty, so a room the phone kept from an earlier check would only show as lost.
  await forget();
  try {
    await load();
  } catch (error) {
    await close();
    throw error;
  }
  return { ...tab, load, connection: phoneNetwork, loseNextChange, kill, history, draw, close };
}
