import type { Page } from 'playwright';
import { chooseMission, modePanel, press, readyAndStart, showModes } from './kinetic-modes-room.ts';
import { connected } from './kinetic-smoke-helpers.ts';

/** One player drops out for a moment, then the server restarts if the caller can do that. */
export async function interrupt(pages: Page[], restart?: () => Promise<void>) {
  const player = pages.at(-1)!;
  const url = player.url();
  const online = (n: number) =>
    pages[0].waitForFunction((text) => document.getElementById('people')?.textContent === text, n + ' online');
  await player.goto('about:blank');
  await online(pages.length - 1);
  await player.goto(url);
  await connected(player);
  await restart?.();
  for (const page of pages) await connected(page);
  for (const page of pages) await showModes(page);
  await online(pages.length);
  await modePanel(pages[0]).getByText(/away/).first().waitFor({ state: 'detached' });
}

/** The host opens the next round and picks its mission. */
export async function nextRound(pages: Page[], level: number) {
  const [host, ...guests] = pages;
  await press(host, 'New round');
  await chooseMission(host, level);
  await readyAndStart(host, guests);
}
