import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { competitionMatch } from './kinetic-modes-competition.ts';
import { FACTORY, freeMatch, GRAVITY, rolesMatch, turnsMatch, TWINS, type Match } from './kinetic-modes-coop.ts';
import { modePanel, openModeRoom, showModes } from './kinetic-modes-room.ts';

export const modeMatches: Record<string, { level: number; play: Match }> = {
  free: { level: TWINS, play: freeMatch },
  roles: { level: FACTORY, play: rolesMatch },
  turns: { level: TWINS, play: turnsMatch },
  competition: { level: GRAVITY, play: competitionMatch },
};

async function capture(pages: Page[], name: string) {
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (!directory) return;
  for (const [page, device] of [[pages[0], 'desktop'] as const, [pages.at(-1)!, 'phone'] as const]) {
    await showModes(page);
    await modePanel(page).scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${directory}/mode-${name}-${device}.png` });
  }
}

/** A complete match in one mode, lobby to result and into the next round. Returns its length in ms. */
export async function modeMatch(
  browser: Browser,
  origin: string,
  mode: string,
  count = 3,
  restart?: () => Promise<void>,
) {
  const started = performance.now();
  const { level, play } = modeMatches[mode];
  const room = await openModeRoom(browser, origin, level, count);
  try {
    await play(room.pages, restart);
    await capture(room.pages, mode + '-' + count);
    assert.deepEqual(room.errors, []);
  } catch (error) {
    await capture(room.pages, mode + '-' + count + '-failed').catch(() => {});
    for (const [i, page] of room.pages.entries()) {
      const texts = await page.locator('#status, #mode, #notice, #room-mode-panel').allInnerTexts();
      console.error('KINETIC_MODE_PLAYER ' + JSON.stringify({ page: i + 1, texts }));
    }
    throw new Error(`Kinetic ${mode} match with ${count} players`, { cause: error });
  } finally {
    await room.close();
  }
  return Math.round(performance.now() - started);
}

export async function modesSmoke(browser: Browser, origin: string) {
  for (const mode of Object.keys(modeMatches)) await modeMatch(browser, origin, mode);
}
