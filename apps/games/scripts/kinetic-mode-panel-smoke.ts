import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { assertFocusKept, assertModePanel, modePanel, press } from './kinetic-mode-panel-support.ts';
import { closePanels, openPanel } from './kinetic-panel-smoke-support.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';

const MODES = [
  { title: 'Specialist roles', playing: 'Your roles:' },
  { title: 'Taking turns', playing: 'Your turn', time: 'Turn time' },
  { title: 'Competition', playing: 'Submit attempt', time: 'Build time' },
];
const connected = (page: Page) =>
  page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
const heading = (page: Page, title: string, phase: string) =>
  modePanel(page)
    .locator('summary', { hasText: `${title} · ${phase}` })
    .waitFor();
const secondsLeft = async (page: Page) =>
  Number(/(\d+) s left/.exec(await modePanel(page).innerText())?.[1] ?? assert.fail('No time left in words'));

/** One round of one mode: the host uses only the keyboard, and the guest keeps the inspector closed. */
async function round(host: Page, guest: Page, mode: (typeof MODES)[number]) {
  const { title, playing, time } = mode;
  await modePanel(host).locator('input[type=radio]:checked').focus();
  await host.keyboard.press('ArrowDown');
  assert.equal(await modePanel(host).getByRole('radio', { name: title }).isChecked(), true);
  if (time) await modePanel(host).getByLabel(time).selectOption({ index: 1 });
  await assertModePanel(host, title + ' setup');
  await press(host, 'Change mode');
  await heading(host, title, 'Waiting to start');
  await assertFocusKept(host, title + ' lobby');
  await openPanel(guest, 'inspector');
  await press(guest, 'Ready');
  await modePanel(host).getByText('Player 2: Ready').waitFor();
  await assertModePanel(guest, title + ' lobby');
  await closePanels(guest);
  await press(host, 'Start round');
  await heading(host, title, 'Round running');
  await assertFocusKept(host, title + ' round');
  await modePanel(host).getByText(playing).first().waitFor();
  await assertModePanel(host, title + ' round');
  await guest.locator('#notice', { hasText: `${title} · Round running` }).waitFor();
  if (time) {
    const before = await secondsLeft(host);
    await host.waitForTimeout(2100);
    assert.ok((await secondsLeft(host)) < before, title + ' counts down while nothing else changes');
  }
  if (title === 'Taking turns') {
    await press(host, 'Pass turn');
    await guest.locator('#notice', { hasText: 'Your turn' }).waitFor();
    await assertFocusKept(host, 'Passing the turn');
  }
  await press(host, 'End round');
  await heading(host, title, 'Round finished');
  await assertFocusKept(host, title + ' results');
  await assertModePanel(host, title + ' results');
  await guest.locator('#notice', { hasText: 'Round finished' }).waitFor();
}

/** U01, N05–N08: the mode panel by keyboard, for accessibility and at phone sizes, in every mode. */
export async function modePanelSmoke(browser: Browser, origin: string) {
  const sizes = [
    { width: 360, height: 640 },
    { width: 844, height: 390 },
  ];
  await Promise.all(sizes.map((viewport) => modePanelAt(browser, origin, viewport)));
}

async function modePanelAt(browser: Browser, origin: string, viewport: { width: number; height: number }) {
  const context = () => browser.newContext({ viewport, hasTouch: true, isMobile: true });
  const contexts = [await context(), await context()];
  try {
    const [host, guest] = await Promise.all(contexts.map((item) => item.newPage()));
    await host.goto(origin + '/games/kinetic/?resume=1');
    await connected(host);
    await dismissFirstVisitTutorial(host);
    await guest.goto(host.url());
    await connected(guest);
    await openPanel(host, 'inspector');
    await modePanel(host).locator('summary').focus();
    await host.keyboard.press('Enter');
    await modePanel(host).locator('summary', { hasText: 'Free cooperation' }).waitFor();
    await assertModePanel(host, 'Free cooperation');
    for (const mode of MODES) await round(host, guest, mode);
    console.log(`U01 mode panel ${viewport.width}×${viewport.height}`);
  } finally {
    await Promise.all(contexts.map((item) => item.close()));
  }
}
