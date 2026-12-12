import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type HistoryFaults = {
  unsupported: boolean;
  offline: boolean;
  dropUndo: boolean;
  dropped: boolean;
  holdUndo: boolean;
  original?: HistoryCommand;
  disconnect?: () => Promise<void>;
  held?: { command: HistoryCommand; release: () => void };
};

export async function historyFaultRoute(page: Page, watch: HistoryWatch) {
  const faults: HistoryFaults = {
    unsupported: false,
    offline: false,
    dropUndo: false,
    dropped: false,
    holdUndo: false,
  };
  await page.routeWebSocket(workshopSocket, async (socket) => {
    if (faults.offline) {
      await socket.close({ code: 1012, reason: 'History offline acceptance' });
      return;
    }
    const server = socket.connectToServer();
    faults.disconnect = () => socket.close({ code: 1012, reason: 'History offline acceptance' });
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      // Exercise the legacy fallback: this simulated Worker cannot answer resume requests.
      if (value.t === 'resume') return;
      if (value.t === 'edit-command' && value.edit?.t === 'history-undo') {
        if (faults.dropUndo && !faults.original) faults.original = value;
        if (faults.holdUndo && !faults.held) {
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
        value.editCapabilities = (value.editCapabilities ?? []).filter(
          (capability: string) => capability !== 'undo-redo',
        );
        forwarded = JSON.stringify(value);
      }
      recordHistory(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}
