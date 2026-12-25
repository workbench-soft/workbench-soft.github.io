import type { Browser, BrowserContext, Page } from 'playwright';
import { chooseCuratedMission } from './kinetic-choose-curated-mission.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { connected } from './kinetic-smoke-helpers.ts';

export type ModeRoom = { pages: Page[]; errors: string[]; close: () => Promise<void> };
const DESKTOP = { viewport: { width: 1280, height: 800 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** One room on a real mission. Each player has a separate browser context; the last one holds a phone. */
export async function openModeRoom(browser: Browser, origin: string, level: number, count: number): Promise<ModeRoom> {
  const contexts: BrowserContext[] = [];
  const room: ModeRoom = {
    pages: [],
    errors: [],
    close: async () => void (await Promise.all(contexts.map((c) => c.close()))),
  };
  try {
    for (let i = 0; i < count; i++) {
      const context = await browser.newContext(i > 0 && i === count - 1 ? PHONE : DESKTOP);
      contexts.push(context);
      const page = await context.newPage();
      page.setDefaultTimeout(15_000);
      page.on('pageerror', (error) => room.errors.push(error.message));
      await page.goto(i ? room.pages[0].url() : origin + '/games/kinetic/?new=1');
      await connected(page);
      if (!i) {
        await page.locator('#campaign-open').click();
        await chooseMission(page, level);
      }
      room.pages.push(page);
      await showModes(page);
    }
    return room;
  } catch (error) {
    await room.close();
    throw error;
  }
}

export const modePanel = (page: Page) => page.locator('#room-mode-panel .mode-panel');

export async function showModes(page: Page) {
  await openPanel(page, 'inspector');
  await modePanel(page).evaluate((node) => ((node as HTMLDetailsElement).open = true));
}

export async function press(page: Page, name: string | RegExp) {
  await showModes(page);
  await modePanel(page).getByRole('button', { name, exact: true }).click();
}

export const sees = (page: Page, text: string | RegExp) => modePanel(page).getByText(text).first().waitFor();

/** The host picks a mode and starts once each guest is ready. */
export async function startMode(pages: Page[], mode: string, options: Record<string, string> = {}) {
  const [host, ...guests] = pages;
  await showModes(host);
  await modePanel(host).getByRole('radio', { name: mode }).check();
  for (const [label, value] of Object.entries(options)) await modePanel(host).getByLabel(label).selectOption(value);
  await press(host, 'Change mode');
  await readyAndStart(host, guests);
}

export async function readyAndStart(host: Page, guests: Page[]) {
  for (const guest of guests) {
    await press(guest, 'Ready');
    await modePanel(guest).locator('button[aria-pressed="true"]').waitFor();
  }
  await press(host, 'Start round');
  for (const page of [host, ...guests]) await sees(page, /Round running/);
}

export async function chooseMission(page: Page, level: number) {
  await page.locator('dialog.campaign-dialog').waitFor();
  page.once('dialog', (dialog) => void dialog.accept());
  await chooseCuratedMission(page, level);
  await page.locator('dialog.campaign-dialog').waitFor({ state: 'hidden' });
}
