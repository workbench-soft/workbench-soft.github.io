import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { PartyRoom } from './party-room.ts';
import { advanceUntil, drawingStroke, hostIsDrawing, join, start } from './party.ts';

describe('Drawing, guessing and round results', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom(),
      page = await open('/games/r/' + party.code, party);
    await expect(page).toBeAccessible();
    await join(page, 'Avery');
    await start(page, party, 'guess');
    await hostIsDrawing(page, party);
    await expect(page).toBeAccessible();
    await page.locator('.choices .choice > button').first().click();
    await page.locator('.word-now').waitFor();
    await drawingStroke(page);
    await expect(page).toBeAccessible();
    const word = party.room.guess!.word;
    const guest = await open('/games/r/' + party.code, party);
    await guest.locator('.join input').fill('Robin');
    await guest.locator('.join .animal').nth(1).click();
    await guest.locator('.play').waitFor();
    await expect(guest).toBeAccessible();
    await guest.locator('.chat-form input').fill(word);
    await guest.locator('.chat-form input').press('Enter');
    await guest.locator('.got-it').waitFor();
    await expect(guest).toBeAccessible();
    advanceUntil(party, () => party.room.phase === 'turnEnd');
    await page.locator('.overlay-low').waitFor();
    await expect(page).toBeAccessible();
    advanceUntil(party, () => party.room.phase === 'gameEnd');
    expect(party.room.phase).toBe('gameEnd');
    await page.locator('.results').waitFor();
    await expect(page).toBeAccessible();
  });
});

describe('Kids picture-word guesses', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom(),
      page = await open('/games/r/' + party.code, party);
    await expect(page).toBeAccessible();
    await join(page, 'Avery');
    await start(page, party, 'guess', true);
    await hostIsDrawing(page, party);
    await page.locator('.choices .choice > button').first().click();
    const guest = await open('/games/r/' + party.code, party);
    await guest.locator('.join input').fill('Robin');
    await guest.locator('.join .animal').nth(1).click();
    await guest.locator('.options').waitFor();
    await expect(guest).toBeAccessible();
    const view = party.room.viewFor(party.player('Robin'), party.clock()).guess!;
    const wrong = view.options!.findIndex((word) => word !== party.room.guess!.word);
    await guest.locator('.option').nth(wrong).click();
    await guest.locator('.option-wrong').waitFor();
    await expect(guest).toBeAccessible();
  });
});
