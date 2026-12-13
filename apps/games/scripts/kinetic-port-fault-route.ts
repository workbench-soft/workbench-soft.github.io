import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type PortFaults = {
  unsupported: boolean;
  offline: boolean;
  hold: boolean;
  dropAck: boolean;
  dropped: boolean;
  original?: HistoryCommand;
  held?: { command: HistoryCommand; release: () => void };
  disconnect?: () => Promise<void>;
};

export async function portFaultRoute(page: Page, watch: HistoryWatch) {
  const faults: PortFaults = { unsupported: false, offline: false, hold: false, dropAck: false, dropped: false };
  await page.routeWebSocket(workshopSocket, async (socket) => {
    if (faults.offline) return socket.close({ code: 1012, reason: 'Port outage acceptance' });
    const server = socket.connectToServer();
    faults.disconnect = () => socket.close({ code: 1012, reason: 'Port outage acceptance' });
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      // Exercise the legacy fallback: this simulated Worker cannot answer resume requests.
      if (value.t === 'resume') return;
      if (value.t === 'edit-command' && value.edit?.t === 'link') {
        if (faults.dropAck && !faults.original) faults.original = value;
        if (faults.hold) {
          if (!faults.held)
            faults.held = {
              command: value,
              release: () => {
                faults.hold = false;
                server.send(message);
              },
            };
          if (value.commandId === faults.held.command.commandId) return;
        }
      }
      server.send(message);
    });
    server.onMessage((message) => {
      const value = JSON.parse(String(message));
      if (faults.dropAck && value.t === 'edit-ack' && value.commandId === faults.original?.commandId) {
        faults.dropped = true;
        faults.unsupported = true;
        return;
      }
      const forwarded =
        value.t === 'state' && faults.unsupported ? JSON.stringify({ ...value, editProtocol: 2 }) : message;
      recordHistory(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}
