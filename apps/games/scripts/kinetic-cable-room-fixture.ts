import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { blueprintForkPayload } from '../src/shared/machine-blueprint-backup.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { connected } from './kinetic-smoke-helpers.ts';

export async function openCableMission(owner: Page, peer: Page, level: number, title: string) {
  const payload = blueprintForkPayload({
    schemaVersion: 1,
    catalogVersion: 1,
    name: title.slice(0, 80),
    savedAt: Date.now(),
    level,
    design: levelBlueprint(level),
  });
  const created = await owner.evaluate(async (data) => {
    const response = await fetch('/games/ws/machine-private/fork', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { status: response.status, room: (await response.json()).room as string };
  }, payload);
  assert.equal(created.status, 201);
  assert.match(created.room, /^[a-f0-9]{24}$/);
  const url = new URL(owner.url());
  url.searchParams.set('room', 'p-' + created.room);
  url.hash = '';
  await owner.goto(url.href);
  await connected(owner);
  const invitation = await owner.request.post(
    new URL('/games/ws/machine-private/' + created.room + '/invite', url).href,
    { headers: { Origin: url.origin }, data: { role: 'editor' } },
  );
  assert.equal(invitation.status(), 201);
  const invite = await invitation.json();
  const guest = new URL(url);
  guest.hash = new URLSearchParams({ invite: invite.token }).toString();
  await peer.goto(guest.href);
  await connected(peer);
}
