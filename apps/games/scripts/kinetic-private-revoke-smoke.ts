import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function revokeSmoke(owner: Page, guest: Page, path: string, participantId: string) {
  // Open a second socket and keep it alive until the owner revokes membership.
  await guest.evaluate(async (endpoint) => {
    const url = new URL(endpoint, location.href);
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(url);
    const state = document.createElement('output');
    state.id = 'revocation-test-result';
    state.hidden = true;
    document.body.append(state);
    ws.addEventListener('close', (event) => {
      state.value = String(event.code);
    });
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('message', (event) => {
        if (JSON.parse(String(event.data)).t === 'welcome') resolve();
      });
      ws.addEventListener('error', () => reject(new Error('Revocation socket failed')), { once: true });
    });
  }, path);
  const status = await owner.evaluate(
    async ({ endpoint, id }) => {
      const body = JSON.stringify({ participantId: id });
      const response = await fetch(endpoint + '/revoke', { method: 'POST', body });
      return response.status;
    },
    { endpoint: path, id: participantId },
  );
  assert.equal(status, 204);
  await guest.waitForFunction(() => document.querySelector('#revocation-test-result')?.textContent === '1008');
  const denied = await guest.evaluate(async (endpoint) => {
    const response = await fetch(endpoint + '/membership', { method: 'POST' });
    return response.status;
  }, path);
  assert.equal(denied, 403);
}
