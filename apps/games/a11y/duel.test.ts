import { describe, expect, it } from 'vitest';
import { gamePages } from './browser.ts';
import { PartyRoom } from './party-room.ts';
import { join, start } from './party.ts';

describe('Clue duel giver, validation, guessing, reveal and results', () => {
  const { open } = gamePages();
  it('is accessible', async () => {
    const party = new PartyRoom();
    const host = await open('/games/r/' + party.code, party);
    await expect(host).toBeAccessible();
    await join(host, 'Avery');
    const guest = await open('/games/r/' + party.code, party);
    await join(guest, 'Robin');
    party.command(party.player('Robin'), { t: 'team', team: 'red' });
    await start(host, party, 'duel');
    const duel = party.room.duel!;
    expect(duel.givers.red).toBe(party.room.hostId);
    await host.locator('.duel .task-form input').waitFor();
    await guest.locator('.duel-board').waitFor();
    await expect(host).toBeAccessible();
    await expect(guest).toBeAccessible();
    await host.locator('.task-form input').fill(duel.board[0]);
    await host.locator('.task-form button[type=submit]').click();
    await host.locator('.task-form .error').waitFor();
    await expect(host).toBeAccessible();
    const clue = ['equator', 'cosmos', 'luminous', 'zephyr'].find((word) =>
      duel.board.every((item) => !word.includes(item.toLowerCase()) && !item.toLowerCase().includes(word)),
    );
    expect(clue).toBeDefined();
    await host.locator('.task-form input').fill(clue!);
    await host.locator('.task-form button[type=submit]').click();
    await expect.poll(() => duel.clues.red).toBe(clue);
    party.command(duel.givers.blue, { t: 'clue', text: clue! });
    await guest.locator('.duel-card:enabled').first().waitFor();
    await expect(host).toBeAccessible();
    await expect(guest).toBeAccessible();
    for (const index of duel.targets.red) await guest.locator('.duel-card').nth(index).click();
    await guest.locator('.duel-center .row > .btn').click();
    await guest.locator('.team-red .tag').filter({ hasText: 'Locked' }).waitFor();
    await expect(guest).toBeAccessible();
    const blue = party.room.online().find((player) => player.team === 'blue' && player.id !== duel.givers.blue)!;
    for (const index of duel.targets.blue) party.command(blue.id, { t: 'toggle', index });
    party.command(blue.id, { t: 'lock' });
    await expect.poll(() => duel.stage).toBe('reveal');
    await host.locator('.duel-center > p.center').waitFor();
    await expect(host).toBeAccessible();
    await expect(guest).toBeAccessible();
    party.tick();
    await host.locator('.results').waitFor();
    await expect(host).toBeAccessible();
    await expect(guest).toBeAccessible();
  });
});
