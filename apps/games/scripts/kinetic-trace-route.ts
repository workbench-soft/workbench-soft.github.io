import { workshopSocket } from './kinetic-free-workshop-fixture.ts';
import type { Page } from 'playwright';
import { recordTrace, type TraceWatch } from './kinetic-trace-observer.ts';

export type TraceFaults = {
  holdRequest: boolean;
  holdResponse: boolean;
  held?: { requestId: string; release: () => void };
};
export async function traceRoute(page: Page, watch: TraceWatch) {
  const faults: TraceFaults = { holdRequest: false, holdResponse: false };
  await page.routeWebSocket(workshopSocket, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      recordTrace(watch, 'sent', message);
      const value = JSON.parse(String(message));
      if (value.t === 'replay-request' && faults.holdRequest) {
        if (!faults.held) faults.held = { requestId: value.requestId, release: () => server.send(message) };
        return;
      }
      server.send(message);
    });
    server.onMessage((message) => {
      const value = JSON.parse(String(message));
      const deliver = () => {
        recordTrace(watch, 'received', message);
        socket.send(message);
      };
      if (value.t === 'replay-result' && faults.holdResponse) {
        if (!faults.held) faults.held = { requestId: value.requestId, release: deliver };
        return;
      }
      deliver();
    });
  });
  return faults;
}
export function releaseTrace(faults: TraceFaults) {
  const held = faults.held;
  faults.held = undefined;
  faults.holdRequest = faults.holdResponse = false;
  held?.release();
}
