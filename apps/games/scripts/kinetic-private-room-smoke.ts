import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { revokeSmoke } from './kinetic-private-revoke-smoke.ts';
import { HEARTBEAT_PING, HEARTBEAT_PONG } from '../src/shared/machine-heartbeat.ts';

async function post(page: Page, path: string, payload = {}) {
  return page.evaluate(
    async ({ endpoint, data }) => {
      const response = await fetch(endpoint, { method: 'POST', body: JSON.stringify(data) });
      return { status: response.status, data: await response.json().catch(() => null) };
    },
    { endpoint: path, data: payload },
  );
}

export async function privateRoomSmoke(page: Page) {
  const created = await post(page, '/games/ws/machine-private/create');
  assert.equal(created.status, 201);
  assert.equal(created.data.member.role, 'owner');
  const path = '/games/ws/machine-private/' + created.data.room;
  const owner = await post(page, path + '/membership');
  assert.deepEqual(owner.data, created.data.member);
  assert.equal((await post(page, path + '/bootstrap')).status, 404);
  const issued = await post(page, path + '/invite', { role: 'viewer' });
  assert.equal(issued.status, 201);
  const browser = page.context().browser();
  assert.ok(browser);
  const context = await browser.newContext();
  try {
    const guest = await context.newPage();
    await guest.goto(page.url());
    assert.equal((await post(guest, path + '/membership')).status, 403);
    const joined = await post(guest, path + '/membership', { invite: issued.data.token });
    assert.equal(joined.status, 201);
    assert.equal(joined.data.role, 'viewer');
    assert.equal((await post(guest, path + '/invite', { role: 'editor' })).status, 403);
    const result = await guest.evaluate(
      ({ endpoint, ping, pong }) => {
        return new Promise<{ member: unknown; notice: string; heartbeat: boolean }>((resolve, reject) => {
          const url = new URL(endpoint, location.href);
          url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
          const socket = new WebSocket(url);
          let member: unknown;
          let heartbeat = false;
          const timeout = setTimeout(() => {
            socket.close();
            reject(new Error('Private viewer check timed out'));
          }, 5000);
          socket.addEventListener('error', () => {
            clearTimeout(timeout);
            reject(new Error('Private viewer socket failed'));
          });
          socket.addEventListener('message', (event) => {
            const message = JSON.parse(String(event.data));
            if (message.t === 'welcome') {
              member = message.member;
              if (message.heartbeat !== 1) return;
              socket.send(ping);
            }
            if (event.data === pong) {
              heartbeat = true;
              socket.send(JSON.stringify({ t: 'reset' }));
            }
            if (message.t !== 'notice') return;
            clearTimeout(timeout);
            socket.close();
            resolve({ member, notice: message.message, heartbeat });
          });
        });
      },
      { endpoint: path, ping: HEARTBEAT_PING, pong: HEARTBEAT_PONG },
    );
    assert.equal(result.heartbeat, true);
    assert.deepEqual(result.member, joined.data);
    assert.match(result.notice, /View-only/);
    await revokeSmoke(page, guest, path, joined.data.participantId);
  } finally {
    await context.close();
  }
}
