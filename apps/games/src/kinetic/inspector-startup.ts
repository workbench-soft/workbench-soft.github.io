import { privateRoom } from './room-address.ts';

export function simpleInspectorFor(url: URL) {
  const room = url.searchParams.get('room') ?? '';
  return !url.searchParams.has('draft') && privateRoom(room) && url.hash === '#sample-blank';
}
