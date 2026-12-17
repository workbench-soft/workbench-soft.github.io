import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryCommand } from './kinetic-history-observer.ts';
import { recordRun, type RunWatch } from './kinetic-run-observer.ts';
import type { RunCommand } from '../src/shared/machine-run-control-command.ts';

export type PlacementHold = {
  enabled: boolean;
  held?: { command: HistoryCommand; release: () => void };
  runEnabled: boolean;
  runHeld?: { command: RunCommand; release: () => void };
};

export async function placementHoldRoute(page: Page, watch: RunWatch) {
  const hold: PlacementHold = { enabled: false, runEnabled: false };
  await page.routeWebSocket(workshopSocket, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordRun(watch, 'sent', message);
      if (hold.runEnabled && value.t === 'run-command') {
        if (hold.runHeld) assert.deepEqual(value, hold.runHeld.command, 'A retry retains the exact held run envelope');
        else
          hold.runHeld = {
            command: value,
            release: () => {
              hold.runEnabled = false;
              hold.runHeld = undefined;
              server.send(message);
            },
          };
        return;
      }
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
      recordRun(watch, 'received', message);
      socket.send(message);
    });
  });
  return hold;
}
