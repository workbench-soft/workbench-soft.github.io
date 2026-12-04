import { describe, expect, it } from 'vitest';
import { LANGS } from '../src/shared/protocol.ts';
import { gamePages } from './browser.ts';
import { PartyRoom } from './party-room.ts';
import { join } from './party.ts';

describe('Localized animal selection and lobby', () => {
  const { open, close } = gamePages();
  it('is accessible', async () => {
    const room = new PartyRoom(),
      page = await open('/games/r/' + room.code, room);
    await expect(page).toBeAccessible();
    await close(page);
    for (const locale of LANGS) {
      const party = new PartyRoom(),
        localized = await open('/games/r/' + party.code, party, locale);
      await localized.locator('.join .lang-pick').selectOption(locale);
      await expect.soft(localized).toBeAccessible();
      await join(localized, 'Avery', locale);
      await expect.soft(localized).toBeAccessible();
      await close(localized);
    }
  });
});

describe('Pending and rejected room admission', () => {
  const { open, close } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom();
    party.holdHello = true;
    const page = await open('/games/r/' + party.code, party);
    await expect(page).toBeAccessible();
    await page.locator('.join .animal').first().click();
    await page.getByText('Connecting…', { exact: true }).waitFor();
    await expect(page).toBeAccessible();
    party.release();
    await page.locator('.lobby').waitFor();
    await expect(page).toBeAccessible();
    await close(page);
    const full = new PartyRoom();
    full.reject = 'full';
    const rejected = await open('/games/r/' + full.code, full);
    await rejected.locator('.join .animal').first().click();
    await rejected.locator('.room-main > .card.center a').waitFor();
    await expect(rejected).toBeAccessible();
  });
});
