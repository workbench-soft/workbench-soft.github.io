import { readsSpace, spaceOf, SPACE_UPGRADE_CLOSE } from '../src/shared/machine-space.ts';
import type { Blueprint } from '../src/shared/machine.ts';

// Old installs show this text as-is. Current clients replace it with their own translated copy.
export const SPACE_UPGRADE_NOTICE = 'This room uses 3D physics. Update the app or reload the page to join.';

/**
 * A client that predates the spatial world would draw a spatial room as a flat sheet.
 * It gets one notice and a close code it can't mistake for a network drop.
 */
export function spaceUpgradeSocket(request: Request, design: Blueprint): Response | undefined {
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return;
  if (readsSpace(new URL(request.url).searchParams.get('space'), spaceOf(design))) return;
  const [client, server] = Object.values(new WebSocketPair());
  server.accept();
  server.send(JSON.stringify({ t: 'notice', message: SPACE_UPGRADE_NOTICE }));
  server.close(SPACE_UPGRADE_CLOSE, 'space-protocol');
  return new Response(null, { status: 101, webSocket: client });
}
