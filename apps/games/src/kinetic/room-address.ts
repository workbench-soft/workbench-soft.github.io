export const privateRoom = (room: string) => /^p-[a-f0-9]{24}$/.test(room);
export const roomEndpoint = (room: string) =>
  privateRoom(room) ? '/games/ws/machine-private/' + room.slice(2) : '/games/ws/machine/' + room;

export function inviteFrom(url: URL, room: string): string | undefined {
  if (!privateRoom(room)) return;
  const invite = new URLSearchParams(url.hash.slice(1)).get('invite');
  if (invite && /^[a-f0-9]{64}$/.test(invite)) return invite;
}

export function roomLink(url: URL, room: string, invite?: string): URL {
  const next = new URL(url);
  next.searchParams.set('room', room);
  next.searchParams.delete('new');
  next.searchParams.delete('draft');
  next.hash = invite ? new URLSearchParams({ invite }).toString() : '';
  return next;
}
