import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { design, phaseIs, prepareRun } from './kinetic-ios-first-mission.ts';
import type { IphonePage } from './kinetic-ios-page.ts';
import { reachable } from './kinetic-ios-reachable.ts';

export const viewport = (page: IphonePage) =>
  page.device.read(() => {
    const { height, width, offsetTop, scale } = window.visualViewport!;
    const [area, board] = ['editor-layout', 'board'].map((id) => document.getElementById(id)?.getBoundingClientRect());
    const below = area && board ? Math.round(area.bottom - board.bottom) : 0;
    return {
      height,
      width,
      offsetTop,
      scale,
      layout: innerHeight,
      scroll: scrollY,
      gap: below,
    };
  });

/** On its side the menu is taller than the screen. A swipe there hides the browser bars. The page grows and still takes touches in the right place. */
export async function browserBars(page: IphonePage) {
  const shown = await viewport(page);
  const x = shown.width / 2;
  const swipe = (from: number, to: number) =>
    page.touch(
      [
        { x, y: shown.height * from },
        { x, y: shown.height * to },
      ],
      0,
    );
  await swipe(0.8, 0.2);
  await delay(1200);
  const hidden = await viewport(page);
  await page.device.shot('menu-bars-hidden');
  await swipe(0.3, 0.9);
  await delay(1200);
  const back = await viewport(page);
  await page.device.shot('menu-bars-shown');
  console.log('IOS browser bars', { shown, hidden, back });
  assert.ok(hidden.height > shown.height, 'Scrolling the menu hides the browser bars');
}

/** Every main control stays on the visible screen and takes a touch. */
export async function mainControls(page: IphonePage) {
  for (const id of ['play', 'toggle-library', 'toggle-inspector', 'history-undo', 'tutorial-help'])
    assert.ok(await page.device.read(reachable, '#' + id), '#' + id + ' takes a touch');
  const overflow = await page.device.read(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, `The page is ${overflow}px wider than the screen`);
}

/** Run, open another app and come back. A local run waits, paused. A room run goes on without the phone. */
export async function appSwitch(page: IphonePage, name: string, local: boolean) {
  await prepareRun(page);
  const before = await design(page);
  await page.device.read(() => {
    document.addEventListener(
      'visibilitychange',
      () => (document.documentElement.dataset.iosLeft = document.getElementById('mode')?.textContent ?? ''),
      { once: true, capture: true },
    );
  });
  await page.tap('#play');
  // A far room confirms the start a moment later.
  await phaseIs(page, 'RUNNING');
  await page.device.leaveAndReturn();
  const left = await page.device.read(() => document.documentElement.dataset.iosLeft);
  console.log('IOS app switch', name, { left });
  assert.ok(left, 'Safari tells the page that it went to the background');
  assert.notEqual(left, 'EDIT', 'The run was still going at the switch');
  if (local) {
    await phaseIs(page, 'PAUSED');
    await page.device.shot(name + '-returned');
    await page.tap('#play');
    // The rest of the run can end before the next look at the page.
    await page.until('resumed', () => document.getElementById('mode')?.textContent !== 'PAUSED');
  } else {
    await page.until('connected', () => document.getElementById('status')?.textContent === 'Connected');
    await page.device.shot(name + '-returned');
  }
  const running = await page.device.read(() => document.getElementById('mode')?.textContent !== 'EDIT');
  if (running) await page.tap('#reset');
  await phaseIs(page, 'EDIT');
  assert.deepEqual((await design(page)).parts, before.parts, 'The machine survives the switch');
  if (!local) await page.tap('#history-undo');
}
