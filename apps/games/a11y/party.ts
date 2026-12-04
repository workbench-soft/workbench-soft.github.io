import { expect } from 'vitest';
import type { Page } from 'playwright';
import type { Lang, Mode } from '../src/shared/protocol.ts';
import type { PartyRoom } from './party-room.ts';

export async function join(page: Page, name: string, locale: Lang = 'en') {
  await page.locator('.join input').fill(name);
  await page.locator('.join .lang-pick').selectOption(locale);
  await page.locator('.join .animal').first().click();
  await page.locator('.lobby').waitFor();
}
export async function start(page: Page, party: PartyRoom, mode: Mode, kids = false) {
  await page.locator(`.mode-${mode}`).click();
  party.command(party.room.hostId, { t: 'settings', settings: { mode, rounds: 1, kids } });
  party.addBots(mode === 'telephone' ? 2 : 3);
  await expect.poll(() => page.locator('.btn-play').isEnabled()).toBe(true);
  await page.locator('.btn-play').click();
  await page.locator('.play').waitFor();
}
export async function hostIsDrawing(page: Page, party: PartyRoom) {
  const host = party.room.hostId;
  advanceUntil(party, () => party.room.guess?.drawerId === host);
  expect(party.room.guess?.drawerId).toBe(host);
  await page.locator('.choices').waitFor();
}
export function advanceUntil(party: PartyRoom, ready: () => boolean) {
  for (let transition = 0; transition < 80 && !ready(); transition++) party.tick();
  expect(ready(), 'The actual service must reach the requested state').toBe(true);
}
export async function drawingStroke(page: Page) {
  const canvas = page.locator('.board canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width * 0.3, box!.y + box!.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.6, { steps: 4 });
  await page.mouse.up();
}
