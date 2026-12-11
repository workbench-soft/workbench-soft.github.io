import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

/** `resume` is absent on links that cannot ask the room for receipts; those replay exactly. */
export type Link = {
  send: (command: EditEnvelope) => void;
  reconnect: () => void;
  resume?: (pending: string[], lastRev: number) => void;
};

export function sendWithTimeout(link: Link, command: EditEnvelope) {
  try {
    link.send(command);
    return setTimeout(() => link.reconnect(), 5000);
  } catch {
    link.reconnect();
    return undefined;
  }
}
