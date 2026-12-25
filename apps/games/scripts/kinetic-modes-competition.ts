import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { movePart, partCount, placePart } from './kinetic-modes-actions.ts';
import type { Match } from './kinetic-modes-coop.ts';
import { modePanel, press, readyAndStart, sees, startMode } from './kinetic-modes-room.ts';
import { interrupt } from './kinetic-modes-round.ts';

async function solve(page: Page, y: number) {
  await movePart(page, await placePart(page, 'trampoline'), 480, y);
  await partCount(page, '1 / 1');
}

// The host and the last player solve the mission in different ways; everyone else gives up.
export const competitionMatch: Match = async (pages, restart) => {
  await startMode(pages, 'Competition', { 'Build time': '900' });
  const [host, rival] = [pages[0], pages.at(-1)!];
  await solve(host, 350);
  await partCount(rival, '0 / 1');
  await solve(rival, 400);
  assert.equal(await host.locator('#play').isDisabled(), true, 'An attempt replaces the shared run');
  await press(host, 'Submit attempt');
  await sees(host, /^solved, parts: 1, ticks: \d+$/);
  await interrupt(pages, restart);
  for (const page of [host, rival]) await partCount(page, '1 / 1');
  await press(rival, 'Share my machine');
  await modePanel(host)
    .getByRole('img', { name: /^Machine of / })
    .waitFor();
  await press(rival, 'Submit attempt');
  await sees(rival, /^solved, parts: 1, ticks: \d+$/);
  for (const page of pages.slice(1, -1)) await press(page, 'Give up');
  for (const page of [host, rival]) await press(page, 'Finish');
  await Promise.all(pages.map((page) => sees(page, /Round finished/)));
  const tables = await Promise.all(pages.map((page) => modePanel(page).locator('ol').innerText()));
  assert.equal(new Set(tables).size, 1, 'Every player reads the same result table');
  assert.match(tables[0], /^Place 1 · Player \d+ · solved/);
  assert.equal(tables[0].match(/solved/g)?.length, 2, 'Both solutions count');
  assert.equal(await modePanel(host).getByRole('img').count(), pages.length - 1, 'Rival machines open after the round');
  await press(host, 'Rematch');
  await readyAndStart(host, pages.slice(1));
  for (const page of pages) await partCount(page, '0 / 1');
};
