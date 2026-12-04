import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type PlacementHold = { enabled: boolean; held?: { command: HistoryCommand; release: () => void } };

export async function placementHoldRoute(page: Page, watch: HistoryWatch) {
  const hold: PlacementHold = { enabled: false };
  await page.routeWebSocket('**/games/ws/machine/*', (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      if (hold.enabled && value.t === 'edit-command' && hold.held && hold.held.command.commandId === value.commandId) {
        assert.deepEqual(value, hold.held.command, 'A retry retains the exact held placement envelope');
        return;
      }
      if (hold.enabled && value.t === 'edit-command' && value.edit?.t === 'put' && !hold.held) {
        hold.held = {
          command: value,
          release: () => {
            hold.enabled = false;
            hold.held = undefined;
            server.send(message);
          },
        };
      } else server.send(message);
    });
    server.onMessage((message) => {
      recordHistory(watch, 'received', message);
      socket.send(message);
    });
  });
  return hold;
}
