import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { memberSmoke } from './kinetic-member-smoke.ts';
import { privateRoomSmoke } from './kinetic-private-room-smoke.ts';
import { privateUiSmoke } from './kinetic-private-ui-smoke.ts';
import { outboxSmoke } from './kinetic-outbox-smoke.ts';
import { conflictSmoke } from './kinetic-conflict-smoke.ts';

export async function resumeSmoke(page: Page) {
  const original = new URL(page.url());
  const room = original.searchParams.get('room');
  const connected = () => page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  const count = await page.locator('#count').textContent();
  await page.goto(original.origin + original.pathname);
  await connected();
  assert.equal(new URL(page.url()).searchParams.get('room'), room);
  assert.equal(await page.locator('#count').textContent(), count);
  await page.locator('#new-workshop').click();
  await page.waitForURL((url) => url.searchParams.get('room') !== room);
  await connected();
  assert.equal(await page.locator('#objective-title').textContent(), 'Hamster express');
  assert.notEqual(new URL(page.url()).searchParams.get('room'), room);
  await page.goto(original.href);
  await connected();
  assert.equal(new URL(page.url()).searchParams.get('room'), room);
  assert.equal(await page.locator('#count').textContent(), count);
  await memberSmoke(page);
  await privateRoomSmoke(page);
  await privateUiSmoke(page);
  await outboxSmoke(page);
  await conflictSmoke(page);
}
