import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import type { RunCommand } from '../src/shared/machine-run-control-command.ts';
import { recordRun, type RunWatch } from './kinetic-run-observer.ts';

export type RunFaults = {
  dropAck: boolean;
  dropped: boolean;
  unsupported: boolean;
  hold: boolean;
  holdPose: boolean;
  original?: RunCommand;
  held?: { command: RunCommand; release: () => void };
  pose?: { release: () => void };
};
export async function runFaultRoute(page: Page, watch: RunWatch) {
  const faults: RunFaults = { dropAck: false, dropped: false, unsupported: false, hold: false, holdPose: false };
  await page.routeWebSocket(workshopSocket, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordRun(watch, 'sent', message);
      if (value.t === 'run-command') {
        if (faults.dropAck && !faults.original) faults.original = value;
        if (faults.hold && !faults.held) {
          faults.held = { command: value, release: () => server.send(message) };
          return;
        }
      }
      server.send(message);
    });
    server.onMessage((message) => {
      const value = JSON.parse(String(message));
      if (value.t === 'run-ack' && value.commandId === faults.original?.commandId && !faults.dropped) {
        faults.dropped = true;
        faults.unsupported = true;
        return;
      }
      let forwarded = message;
      if (value.t === 'state' && faults.unsupported) {
        value.runCapabilities = [];
        forwarded = JSON.stringify(value);
      }
      const deliver = () => {
        recordRun(watch, 'received', forwarded);
        socket.send(forwarded);
      };
      if (value.t === 'frame' && faults.holdPose && !faults.pose) {
        faults.pose = { release: deliver };
        return;
      }
      deliver();
    });
  });
  return faults;
}
