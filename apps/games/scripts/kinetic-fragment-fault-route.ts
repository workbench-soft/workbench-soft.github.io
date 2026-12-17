import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type FragmentFaults = {
  unsupported: boolean;
  offline: boolean;
  dropInsert: boolean;
  dropped: boolean;
  holdInsert: boolean;
  original?: HistoryCommand;
  disconnect?: () => Promise<void>;
  held?: { command: HistoryCommand; release: () => void };
};

export async function fragmentFaultRoute(page: Page, watch: HistoryWatch) {
  const faults: FragmentFaults = {
    unsupported: false,
    offline: false,
    dropInsert: false,
    dropped: false,
    holdInsert: false,
  };
  await page.routeWebSocket(workshopSocket, async (socket) => {
    if (faults.offline) return socket.close({ code: 1012, reason: 'Fragment outage acceptance' });
    const server = socket.connectToServer();
    faults.disconnect = () => socket.close({ code: 1012, reason: 'Fragment outage acceptance' });
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      // Model a legacy Worker: recovery must replay the saved envelope when resume is not supported.
      if (value.t === 'resume') return;
      if (value.t === 'edit-command' && value.edit?.t === 'insert-fragment') {
        if (faults.dropInsert && !faults.original) faults.original = value;
        if (faults.holdInsert && !faults.held) {
          faults.held = { command: value, release: () => server.send(message) };
          return;
        }
      }
      server.send(message);
    });
    server.onMessage((message) => {
      const value = JSON.parse(String(message));
      if (value.t === 'edit-ack' && value.commandId === faults.original?.commandId && !faults.dropped) {
        faults.dropped = true;
        faults.unsupported = true;
        return;
      }
      let forwarded = message;
      if (value.t === 'state' && faults.unsupported) {
        value.editCapabilities = (value.editCapabilities ?? []).filter((item: string) => item !== 'edit-fragments');
        forwarded = JSON.stringify(value);
      }
      recordHistory(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}
