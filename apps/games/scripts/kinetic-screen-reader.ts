import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { firstCampaignFixture } from './kinetic-first-campaign-gesture.ts';
import { reach, screenReader } from './kinetic-screen-reader-driver.ts';

/** The first mission from the menu to the win with a real screen reader and no pointer. It opens no room. */
const { SCREEN_READER, CHROMIUM, KINETIC_SCREENSHOT_DIR } = process.env;
const origin = process.env.KINETIC_TEST_ORIGIN ?? 'https://games.workbench-soft.com';
const { series, first, kind } = firstCampaignFixture();
const { solution } = AUTHORED.find((_, index) => authoredId(index) === first.id)!;

const browser = await chromium.launch({ headless: !SCREEN_READER, executablePath: CHROMIUM });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 700 } })).newPage();
page.setDefaultTimeout(20_000);
await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
await page.goto(origin + '/games/kinetic/?lang=en');
await page.locator('[data-menu-mode="campaigns"]').waitFor();
const reader = await screenReader(SCREEN_READER, page);
const missing: string[] = [];

/** What the reader said has to hold each expected text. */
async function hear(what: string, ...expected: (string | RegExp)[]) {
  const said = await reader.said();
  console.log(`${SCREEN_READER ?? 'keys'} ${what}: ${said}`);
  if (!SCREEN_READER) return;
  if ((said.match(notes)?.length ?? 0) > 1) missing.push(`${what}: saving notes in "${said.slice(0, 200)}"`);
  for (const text of expected)
    if (!new RegExp(text, 'i').test(said)) missing.push(`${what}: no ${text} in "${said.slice(0, 200)}"`);
}

/** A key that does nothing, so the reader can finish its own hint and get to the news. */
const listen = async (wait = 3000) => {
  if (SCREEN_READER) await delay(3000);
  await reader.press('Shift', wait);
};

/** The focused button may say once why it is not available. Said again, saving notes bury the result. */
const notes = /pending simulation action|finish saving/gi;

/** Readers say some signs as words, so only the words have to match. */
const escape = (text: string) => (text.match(/[\p{L}\d]+/gu) ?? []).join('.+');

/** Reach a control, hear its name and kind, then press it. */
async function press(selector: string, role = 'button') {
  const control = await reach(page, reader, selector);
  const label = (await control.getAttribute('aria-label')) ?? (await control.innerText()).split('\n')[0];
  await hear(selector, escape(label.replace(/^[^\p{L}]+/u, '').trim()), role);
  await reader.press('Enter');
  await delay(500);
}

async function fill(id: string, value: number) {
  const field = await reach(page, reader, '#' + id);
  await hear(id, escape(await page.locator(`label[for="${id}"]`).innerText()), /edit|text field/);
  await field.fill(String(value));
}

try {
  await press('[data-menu-mode="campaigns"]');
  await press(`[data-campaign-series="${series.id}"]`);
  await press(`[data-campaign-path-next="${first.id}"]`);
  await page.locator('#play').waitFor();
  for (const part of solution) {
    if ((await page.locator('#toggle-library').getAttribute('aria-expanded')) !== 'true')
      await press('#toggle-library');
    await press(`[data-kind="${kind}"]:visible`);
    if ((await page.locator('#toggle-inspector').getAttribute('aria-expanded')) !== 'true')
      await press('#toggle-inspector');
    await press('#place-center');
    await hear('placed', 'added');
    // The exact position is in a folded section inside another one.
    for (const folded of [
      'details:has(> summary):has(.precise-panel):not([open]) > summary',
      '.precise-panel:not([open]) > summary',
    ])
      if (await page.locator(folded).count()) await press(folded, 'collapsed');
    await fill('precise-x', part.x);
    await fill('precise-y', part.y);
    await fill('precise-angle', Number(((part.a * 180) / Math.PI).toFixed(3)));
    await press('#apply-pose');
    await listen();
    await hear('moved', /sav|sent|appl/);
    await page.waitForFunction((x) => document.getElementById('pos-x')?.textContent === x, String(part.x));
  }
  await press('#play');
  await listen(8000);
  await page.locator('#victory').waitFor({ state: 'visible' });
  await hear('win', /complete|solved/);
  console.log('KINETIC_SCREEN_READER', JSON.stringify({ reader: SCREEN_READER ?? 'none', mission: first.id, missing }));
  assert.deepEqual(missing, [], 'The reader says each name, kind and result');
} catch (error) {
  if (KINETIC_SCREENSHOT_DIR) await page.screenshot({ path: KINETIC_SCREENSHOT_DIR + '/screen-reader.png' });
  throw error;
} finally {
  await reader.stop();
  await browser.close();
}
