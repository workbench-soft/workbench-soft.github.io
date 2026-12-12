import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export type ArrangeFaults = {
  unsupported: boolean;
  drop: boolean;
  dropped: boolean;
  hold: boolean;
  original?: HistoryCommand;
  held?: { command: HistoryCommand; release: () => void };
};

export async function arrangeFaultRoute(page: Page, watch: HistoryWatch) {
  const faults: ArrangeFaults = { unsupported: false, drop: false, dropped: false, hold: false };
  await page.routeWebSocket(workshopSocket, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      // Model a legacy Worker: recovery must replay the saved envelope when resume is not supported.
      if (value.t === 'resume') return;
      if (value.t === 'arrange-parts') watch.commands.push(value);
      if (value.t === 'edit-command' && value.edit?.t === 'arrange-parts') {
        if (faults.drop && !faults.original) faults.original = value;
        if (faults.hold && !faults.held) {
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
        value.editCapabilities = (value.editCapabilities ?? []).filter((item: string) => item !== 'arrange-parts');
        forwarded = JSON.stringify(value);
      }
      recordHistory(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}
