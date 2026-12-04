import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { PartyRoom } from './party-room.ts';
import { join } from './party.ts';

describe('Host and guest lobby controls', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom(),
      page = await open('/games/r/' + party.code, party);
    await expect(page).toBeAccessible();
    await join(page, 'Avery');
    const guest = await open('/games/r/' + party.code, party);
    await join(guest, 'Robin');
    await expect(guest).toBeAccessible();
    for (const mode of ['guess', 'telephone', 'duel']) {
      await page.locator('.mode-' + mode).click();
      for (const participant of [page, guest]) {
        await participant.locator(`.room-main[data-game=${mode}]`).waitFor();
        const settings = participant.locator('.settings-fold');
        if (!(await settings.evaluate((element: HTMLDetailsElement) => element.open))) {
          await settings.locator('summary').click();
        }
        await participant.locator('.settings-fold[open]').waitFor();
        await expect.soft(participant).toBeAccessible();
      }
    }
    await page.locator('.chat-form input').fill('Ready to play together');
    await page.locator('.chat-form input').press('Enter');
    await guest.getByText('Ready to play together', { exact: false }).waitFor();
    await expect(page).toBeAccessible();
    await expect(guest).toBeAccessible();
    await page.locator('.player-me .link-btn').click();
    await page.locator('.join').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('.join input').fill('Avery River');
    await page.locator('.join .animal').nth(2).click();
    await page.locator('.lobby').waitFor();
    await guest.locator('.player-name').filter({ hasText: 'Avery River' }).waitFor();
    await expect(page).toBeAccessible();
    await expect(guest).toBeAccessible();
    await page.locator('.invite-link').focus();
    expect(await page.locator('.invite-link').inputValue()).toContain(party.code);
    await expect(page).toBeAccessible();
  });
});
