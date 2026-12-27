import { isNative } from '../game/platform.ts';
import { DEFAULT_SITE } from '../shared/paths.ts';
import { roomEndpoint } from './room-address.ts';

interface Enrollment {
  status: number;
  body?: string;
  quota: boolean;
  token?: string;
}

interface AndroidRooms {
  enroll(input: { room: string; invite?: string }): Promise<Enrollment>;
}

let plugin: AndroidRooms | undefined;
const pending = new Map<string, string>();

export function androidRooms(): boolean {
  const cap = (globalThis as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
  return isNative() && cap?.getPlatform?.() === 'android';
}

export async function joinAndroidRoom(room: string, invite?: string): Promise<Response> {
  pending.delete(room);
  const { registerPlugin } = await import('@capacitor/core');
  plugin ??= registerPlugin<AndroidRooms>('KineticMembership');
  const result = await plugin.enroll({ room, invite });
  if (result.token && result.body && (result.status === 200 || result.status === 201)) {
    pending.set(room, result.token);
  }
  return new Response(result.body ?? null, {
    status: result.status,
    headers: result.quota ? { 'x-kinetic-room-failure': 'quota' } : {},
  });
}

export function androidRoomSocket(room: string, query: string): WebSocket {
  const token = pending.get(room);
  pending.delete(room);
  if (!token) throw new Error('membership-unavailable');
  const endpoint = new URL(roomEndpoint(room), DEFAULT_SITE);
  endpoint.protocol = 'wss:';
  endpoint.search = query;
  return new WebSocket(endpoint.href, ['kinetic.v1', 'member.' + token]);
}
