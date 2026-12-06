import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';

export type Link = { send: (command: EditEnvelope) => void; reconnect: () => void };

export function sendWithTimeout(link: Link, command: EditEnvelope) {
  try {
    link.send(command);
    return setTimeout(() => link.reconnect(), 5000);
  } catch {
    link.reconnect();
    return undefined;
  }
}
