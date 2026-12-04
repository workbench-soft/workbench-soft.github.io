import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { PartyRoom } from './party-room.ts';
import { drawingStroke, join, start } from './party.ts';

describe('Telephone writing, drawing, waiting and revealed albums', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom();
    const page = await open('/games/r/' + party.code, party);
    await expect(page).toBeAccessible();
    await join(page, 'Avery');
    await start(page, party, 'telephone');
    const host = party.room.hostId;
    const peers = () => party.room.online().filter((player) => player.id !== host);
    await page.locator('.task-form input').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('.task-form input').fill('A curious cat beside a tree');
    await page.locator('.task-form button[type=submit]').click();
    await page.locator('.wait').waitFor();
    await expect(page).toBeAccessible();
    for (const peer of peers()) party.command(peer.id, { t: 'submit', step: 0, text: 'A bird on a bicycle' });
    await page.locator('.board-edit').waitFor();
    await drawingStroke(page);
    await expect(page).toBeAccessible();
    await page.locator('.task > .btn-big').click();
    await page.locator('.wait').waitFor();
    for (const peer of peers())
      party.command(peer.id, {
        t: 'submit',
        step: 1,
        actions: [{ k: 'stroke', id: 1, color: '#1e88e5', size: 10, eraser: false, points: [100, 100, 300, 250] }],
      });
    await page.locator('.task-form input').waitFor();
    await expect(page).toBeAccessible();
    await page.locator('.task-form input').fill('A blue path across the paper');
    await page.locator('.task-form button[type=submit]').click();
    for (const peer of peers()) party.command(peer.id, { t: 'submit', step: 2, text: 'A blue river' });
    await page.locator('.album').waitFor();
    await expect(page).toBeAccessible();
    for (let reveal = 0; reveal < 12 && !party.room.tele!.album!.done; reveal++) {
      const before = JSON.stringify(party.room.tele!.album);
      await page.locator('.start > .btn-big').click();
      await expect.poll(() => JSON.stringify(party.room.tele!.album)).not.toBe(before);
      await expect(page).toBeAccessible();
    }
    expect(party.room.tele!.album!.done).toBe(true);
    await page.locator('.start .row').waitFor();
    await expect(page).toBeAccessible();
  });
});
