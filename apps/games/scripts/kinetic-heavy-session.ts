import assert from 'node:assert/strict';
import type { BrowserContext, Page } from 'playwright';

export async function newSoakPage(context: BrowserContext, origin: string) {
  const page = await context.newPage();
  const response = await page.goto(origin + '/games/kinetic/release.json');
  assert.equal(response?.status(), 200, 'Same-origin fixture document');
  return page;
}

async function post(page: Page, endpoint: string, payload: unknown) {
  return page.evaluate(
    async ({ requestPath, requestBody }) => {
      const response = await fetch(requestPath, {
        method: 'POST',
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(10000),
      });
      return { status: response.status, data: response.ok ? await response.json() : null };
    },
    { requestPath: endpoint, requestBody: payload },
  );
}

export function soakParts() {
  return Array.from({ length: 240 }, (_, i) => ({
    id: ('bench-' + i).padEnd(48, 'x'),
    kind: 'steel' as const,
    // Keep 240 dynamic bodies moving without creating overlapping piles.
    x: -8000 + i * 66,
    y: 100,
    a: 0,
  }));
}

export async function createSoakRoom(page: Page) {
  const parts = soakParts();
  const result = await post(page, '/games/ws/machine-private/fork', {
    schemaVersion: 1,
    catalogVersion: 1,
    level: -1,
    design: { parts, links: [] },
  });
  assert.equal(result.status, 201, 'Import the maximum-size sandbox');
  assert.equal(result.data?.member?.role, 'owner');
  assert.match(result.data.room, /^[a-f0-9]{24}$/);
  assert.match(result.data.member.participantId, /^[a-f0-9-]{36}$/);
  return { path: '/games/ws/machine-private/' + result.data.room, owner: result.data.member.participantId as string };
}

export async function joinSoakMember(owner: Page, guest: Page, path: string) {
  const invitation = await post(owner, path + '/invite', { role: 'viewer' });
  assert.equal(invitation.status, 201, 'Create a disposable viewer invitation');
  assert.equal(typeof invitation.data?.token, 'string');
  const joined = await post(guest, path + '/membership', { invite: invitation.data.token });
  assert.equal(joined.status, 201, 'Redeem the invitation in a fresh browser context');
  assert.equal(joined.data?.role, 'viewer');
  assert.match(joined.data.participantId, /^[a-f0-9-]{36}$/);
  return joined.data.participantId as string;
}
