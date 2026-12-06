import type { PaintRoom } from './room';
import { errorResponse, fail } from './errors';
import { route } from './routes';
import { limitIngress, limitReservations } from './rate';
import { requestOrigin } from './origin';
export async function roomRequest(room: PaintRoom, request: Request, unavailable: boolean): Promise<Response> {
  try {
    if (unavailable) fail(503, 'storage-unavailable');
    const url = new URL(request.url);
    if (url.hostname === 'paint-internal')
      return url.pathname === '/ingress-limit' ? limitIngress(room.ctx.storage) : limitReservations(room.ctx.storage);
    requestOrigin(request, room.env);
    return await route(room, request);
  } catch (error) {
    return errorResponse(error);
  }
}
