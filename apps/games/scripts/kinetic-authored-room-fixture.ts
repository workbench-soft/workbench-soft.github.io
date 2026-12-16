import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { blueprintForkPayload } from '../src/shared/machine-blueprint-backup.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { connected } from './kinetic-smoke-helpers.ts';

/** Preserve mission isolation without exposing a mission switch inside the editor. */
export async function openAuthoredMission(page: Page, level: number, title: string) {
  const payload = blueprintForkPayload({
    schemaVersion: 1,
    catalogVersion: 1,
    name: title.slice(0, 80),
    savedAt: Date.now(),
    level,
    design: levelBlueprint(level),
  });
  const created = await page.evaluate(async (data) => {
    const response = await fetch('/games/ws/machine-private/fork', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { status: response.status, room: (await response.json()).room as string };
  }, payload);
  assert.equal(created.status, 201);
  assert.match(created.room, /^[a-f0-9]{24}$/);
  const url = new URL(page.url());
  url.searchParams.set('room', 'p-' + created.room);
  url.hash = '';
  await page.goto(url.href);
  await connected(page);
}
