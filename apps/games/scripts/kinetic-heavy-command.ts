import type { Page } from 'playwright';
import type { SoakWindow } from './kinetic-heavy-types.ts';

export function commandSoak(page: Page, command: 'play' | 'pause') {
  return page.evaluate(
    (messageType) => (window as SoakWindow).kineticSoak![0].socket.send(JSON.stringify({ t: messageType })),
    command,
  );
}
