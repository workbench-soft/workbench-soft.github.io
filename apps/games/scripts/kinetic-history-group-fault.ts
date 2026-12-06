import type { Page } from 'playwright';
import { recordHistory, type HistoryCommand, type HistoryWatch } from './kinetic-history-observer.ts';

export async function groupCopyFault(page: Page, watch: HistoryWatch) {
  const faults: { unsupported: boolean; dropped: boolean; original?: HistoryCommand } = {
    unsupported: false,
    dropped: false,
  };
  await page.routeWebSocket('**/games/ws/machine/*', (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      const value = JSON.parse(String(message));
      recordHistory(watch, 'sent', message);
      if (value.t === 'edit-command' && value.edit?.t === 'duplicate-parts') faults.original ??= value;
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
          (capability: string) => capability !== 'group-actions',
        );
        forwarded = JSON.stringify(value);
      }
      recordHistory(watch, 'received', forwarded);
      socket.send(forwarded);
    });
  });
  return faults;
}
