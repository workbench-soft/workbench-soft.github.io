import { drag } from './paint-browser-move.mjs';
import { phoneServicePort, servicePort } from './paint-two-device-stage.mjs';

/**
 * A second browser of this PC in the place of the phone, for work on the check without a phone.
 * Its room traffic takes the way of the phone, so the same outages reach it.
 */
export async function openStandIn(chromium, { url, phoneNetwork, loseNextChange }) {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: [`--host-resolver-rules=MAP localhost:${servicePort} localhost:${phoneServicePort}`],
  });
  const context = await browser.newContext({ ignoreHTTPSErrors: true, hasTouch: true });
  const errors = [];
  let page;
  const load = async (address = url) => {
    if (!page || page.isClosed()) page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(address);
    await until(() => !!document.querySelector('#layerList .layer-row'), 'the editor');
  };
  const until = (check, label, value) =>
    page.waitForFunction(check, value, { timeout: 60_000, polling: 200 }).catch((cause) => {
      throw new Error(`The stand-in did not reach: ${label}`, { cause });
    });
  const wait = (time) => new Promise((resolve) => setTimeout(resolve, time));
  const kill = async () => {
    const session = await context.newCDPSession(page);
    session.send('Page.crash').catch(() => {});
    await wait(1500);
    await page.close();
  };
  const history = async (id) => {
    await page.evaluate((name) => document.getElementById(name).click(), id);
    await wait(500);
  };
  const draw = async ([x, y], [toX, toY]) => {
    await page.locator('[data-tool="brush"]').click();
    await drag(page, { x, y }, { x: toX, y: toY });
  };
  const evaluate = (work, value) => page.evaluate(work, value);
  await load();
  const close = () => browser.close();
  return { errors, evaluate, until, wait, load, connection: phoneNetwork, loseNextChange, kill, history, draw, close };
}
