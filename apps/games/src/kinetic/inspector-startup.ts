import { privateRoom } from './room-address.ts';

export function simpleInspectorFor(url: URL) {
  return !url.searchParams.has('draft') && privateRoom(url.searchParams.get('room') ?? '') && url.hash === '#sample-blank';
}
