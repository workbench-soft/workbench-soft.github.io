import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import type { TransportCommand } from '../src/shared/machine-transport-command.ts';
import { recordRun, type RunWatch } from './kinetic-run-observer.ts';

type Faults = {
  commands: TransportCommand[];
  original?: TransportCommand;
  drop: boolean;
  dropped: boolean;
  hide: boolean;
  hold: boolean;
  release?: () => void;
};

export async function transportFaultRoute(page: Page, watch: RunWatch) {
  const faults: Faults = { commands: [], drop: false, dropped: false, hide: false, hold: false };
  await page.routeWebSocket(workshopSocket, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordRun(watch, 'sent', message);
      if (value.t === 'transport-command') {
        faults.commands.push(value);
        if ((faults.drop || faults.hold) && !faults.original) faults.original = value;
        if (faults.hold && !faults.release) {
          faults.release = () => server.send(message);
          return;
        }
      }
      server.send(message);
    });
    server.onMessage((message) => {
      const value = JSON.parse(String(message));
      if (faults.drop && !faults.dropped && value.t === 'run-ack' && value.commandId === faults.original?.commandId) {
        faults.dropped = true;
        faults.hide = true;
        return;
      }
      if (faults.hide && value.t === 'state') value.transportCapabilities = [];
      const forwarded = faults.hide && value.t === 'state' ? JSON.stringify(value) : message;
      recordRun(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}

export type TransportFaults = Awaited<ReturnType<typeof transportFaultRoute>>;
