import assert from 'node:assert/strict';
import type { Page, WebSocket } from 'playwright';

/** Keep the real receipt assertion and distinguish missing input from missing server confirmation. */
export function watchButtonReceipts(owner: Page, peer: Page) {
  let revision = 0;
  const outgoing: unknown[] = [];
  const observePeer = (socket: WebSocket) =>
    socket.on('framereceived', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t === 'state' && typeof message.switchRevision === 'number') revision = message.switchRevision;
    });
  const observeOwner = (socket: WebSocket) =>
    socket.on('framesent', ({ payload }) => {
      const message = JSON.parse(String(payload));
      if (message.t === 'run-switch') outgoing.push(message.switchRevision);
    });
  owner.on('websocket', observeOwner);
  peer.on('websocket', observePeer);
  return {
    async receipt(expected: number) {
      const end = Date.now() + 15000;
      const committed = () => revision >= expected;
      while (!committed() && Date.now() < end) await new Promise((resolve) => setTimeout(resolve, 50));
      const focus = await owner.evaluate(() => ({
        active: document.activeElement?.id,
        disabled: document.querySelector<HTMLButtonElement>('#press-pulse-button')?.disabled,
      }));
      assert.equal(
        revision,
        expected,
        'The press is committed to the authoritative journal: ' + JSON.stringify({ outgoing, focus }),
      );
    },
    stop() {
      owner.off('websocket', observeOwner);
      peer.off('websocket', observePeer);
    },
  };
}
