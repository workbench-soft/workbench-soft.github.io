import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { movePart, partCount, phase, placePart, run, seesPart, tryPlace } from './kinetic-modes-actions.ts';
import { modePanel, press, sees, startMode } from './kinetic-modes-room.ts';
import { interrupt, nextRound } from './kinetic-modes-round.ts';
import { link } from './kinetic-smoke-helpers.ts';

export type Match = (pages: Page[], restart?: () => Promise<void>) => Promise<void>;
export const TWINS = -5;
export const FACTORY = -15;
export const GRAVITY = -3;
const all = (pages: Page[], check: (page: Page) => Promise<unknown>) => Promise.all(pages.map(check));

async function winAndEnd(pages: Page[], runner: Page) {
  await run(runner);
  await all(pages, (page) => phase(page, 'VICTORY'));
  await press(pages[0], 'End round');
  await all(pages, (page) => sees(page, /Round finished/));
}

export const freeMatch: Match = async (pages, restart) => {
  const [a, b] = [pages[0], pages.at(-1)!];
  const [one, two] = [await placePart(a, 'trampoline'), await placePart(b, 'trampoline')];
  // Edits in the very same instant settle by revision, so each player waits to see the other's part.
  await movePart(a, one, 300, 350);
  await seesPart(b, one, 300, 350);
  await movePart(b, two, 660, 350);
  await interrupt(pages, restart);
  await run(b);
  await all(pages, (page) => phase(page, 'VICTORY'));
  await a.locator('#reset').click();
  await all(pages, (page) => phase(page, 'EDIT'));
};

const mine = (page: Page) => modePanel(page).getByText('Your turn', { exact: true });

/** The player whose turn it is acts, and the turn passes on. */
async function takeTurn<T>(pages: Page[], act: (page: Page) => Promise<T>) {
  const found = pages.map(async (each) => {
    await mine(each).waitFor();
    return each;
  });
  const page = await Promise.any(found);
  const result = await act(page);
  await mine(page).waitFor({ state: 'detached' });
  return { page, result };
}

export const turnsMatch: Match = async (pages, restart) => {
  await startMode(pages, 'Taking turns', { 'Turn time': '300' });
  const { page: first, result: one } = await takeTurn(pages, (page) => placePart(page, 'trampoline'));
  await tryPlace(first, 'trampoline');
  await first.getByText('Wait for your turn to build.', { exact: true }).waitFor();
  await takeTurn(pages, (page) => movePart(page, one, 300, 350));
  await interrupt(pages, restart);
  await takeTurn(pages, (page) => press(page, 'Pass turn'));
  const { result: two } = await takeTurn(pages, (page) => placePart(page, 'trampoline'));
  await takeTurn(pages, (page) => movePart(page, two, 660, 350));
  await winAndEnd(pages, pages[0]);
  await nextRound(pages, GRAVITY);
  await all(pages, (page) => partCount(page, '0 / 1'));
};

async function holder(pages: Page[], role: string) {
  for (const page of pages) {
    const roles = modePanel(page).locator('p').filter({ hasText: 'Your roles:' });
    if ((await roles.innerText()).includes(role)) return page;
  }
  throw new Error('Nobody holds the role ' + role);
}

export const rolesMatch: Match = async (pages, restart) => {
  await startMode(pages, 'Specialist roles');
  const [mechanic, electrician] = [await holder(pages, 'Mechanic'), await holder(pages, 'Electrician')];
  await tryPlace(electrician, 'switchedBelt');
  await electrician.getByText('Mechanic role needed for mechanical parts and links.', { exact: true }).waitFor();
  const belt = await placePart(mechanic, 'switchedBelt');
  await movePart(mechanic, belt, 455, 301);
  const sensor = await placePart(electrician, 'sensor');
  await movePart(electrician, sensor, 180, 135);
  await link(electrician, sensor, belt);
  assert.equal(await electrician.locator('#play').isDisabled(), true, 'Only the operator runs the machine');
  await interrupt(pages, restart);
  await winAndEnd(pages, await holder(pages, 'Operator'));
  await nextRound(pages, TWINS);
  await all(pages, (page) => partCount(page, '0 / 2'));
};
