import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type CampaignMoveFaults = {
  offline: boolean;
  hold: boolean;
  disconnect?: () => Promise<void>;
  held?: { command: HistoryCommand; release: () => void };
};

// Real Worker traffic is unchanged except for an intentional disconnection or
// delayed delivery of the original edit envelope. Never fabricate a receipt.
export async function campaignMoveRoute(page: Page, watch: HistoryWatch) {
  const faults: CampaignMoveFaults = { offline: false, hold: false };
  await page.routeWebSocket(workshopSocket, async (socket) => {
    if (faults.offline) {
      await socket.close({ code: 1012, reason: 'Campaign touch network acceptance' });
      return;
    }
    const server = socket.connectToServer();
    faults.disconnect = () => socket.close({ code: 1012, reason: 'Campaign touch network acceptance' });
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      if (faults.hold && value.t === 'edit-command' && value.edit?.t === 'edit') {
        if (faults.held) assert.deepEqual(value, faults.held.command, 'A pending move keeps its exact envelope');
        else
          faults.held = {
            command: value,
            release: () => {
              faults.hold = false;
              server.send(message);
            },
          };
        return;
      }
      server.send(message);
    });
    server.onMessage((message) => {
      recordHistory(watch, 'received', message);
      socket.send(message);
    });
  });
  return faults;
}
