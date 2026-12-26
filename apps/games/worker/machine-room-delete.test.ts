import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteRoomResponse, isDeleteRequest, RoomDeletion } from './machine-room-delete.ts';
import { privateRoomRoute } from './machine-private-path.ts';
import { RoomMembers } from './machine-room-members.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine-private/' + 'a'.repeat(24) + '/delete';
const values = new Map<string, unknown>();
const storage = {
  get: async (keys: string[]) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
  put: async (entries: Record<string, unknown>) => Object.entries(entries).forEach(([key, v]) => values.set(key, v)),
  deleteAll: async () => values.clear(),
};
const socket = () => {
  let peer: unknown = { id: 'peer' };
  const close = vi.fn<(code: number, reason: string) => void>();
  const ws = { deserializeAttachment: () => peer, serializeAttachment: (next: unknown) => (peer = next), close };
  return ws as unknown as WebSocket;
};
const request = (token = '', site = origin, method = 'POST') =>
  new Request(origin + path, { method, headers: { Origin: site, Cookie: 'kinetic_member_v1=' + token } });

beforeEach(() => values.clear());

function room(running = false) {
  const sockets = [socket(), socket()];
  const pause = vi.fn<() => Promise<void>>(async () => {});
  const session = { sim: { running }, pause } as unknown as Parameters<typeof deleteRoomResponse>[3];
  const members = new RoomMembers(storage);
  const remove = (req: Request) => deleteRoomResponse(req, members, { sockets: () => sockets }, session, storage);
  return { members, sockets, pause, remove };
}

describe('Private room deletion', () => {
  it('routes only a private room', () => {
    expect(privateRoomRoute(path)?.action).toBe('/delete');
    expect(isDeleteRequest(request())).toBe(true);
    for (const other of [path + '/x', path.replace('-private', ''), path.replace('/delete', '')])
      expect(isDeleteRequest(new Request(origin + other))).toBe(false);
  });

  it('removes everything, disconnects everyone and keeps the link dead', async () => {
    const { members, sockets, pause, remove } = room(true);
    const owner = await members.issue('owner', { design: 'secret' });
    expect((await remove(request(owner.token))).status).toBe(204);
    expect(pause).toHaveBeenCalledOnce();
    expect([...values.keys()]).toEqual(['room-deleted-v1']);
    const load = vi.fn<() => Promise<void>>();
    const restarted = new RoomDeletion(storage);
    await restarted.start(load);
    expect(load).not.toHaveBeenCalled();
    const visit = new Request(origin + path.replace('/delete', '/membership'), { method: 'POST' });
    expect((await restarted.answer(visit, {} as never))?.status).toBe(410);
    for (const ws of sockets) expect(ws.close).toHaveBeenCalledWith(1008, expect.any(String));
  });

  it('refuses editors, viewers, strangers, other sites and other methods', async () => {
    const { members, sockets, remove } = room();
    const owner = await members.issue('owner');
    const editor = await members.issue('editor');
    const viewer = await members.issue('viewer');
    const before = structuredClone([...values]);
    const refused = [
      request(),
      request(editor.token),
      request(viewer.token),
      request(owner.token, 'https://other.example.test'),
      request(owner.token, origin, 'GET'),
    ];
    for (const req of refused) expect((await remove(req)).status).toBe(403);
    expect([...values]).toEqual(before);
    for (const ws of sockets) expect(ws.close).not.toHaveBeenCalled();
  });

  it('answers only a deletion until the room is gone', async () => {
    const { members, sockets } = room();
    const deletion = new RoomDeletion(storage);
    const load = vi.fn<() => Promise<void>>(async () => {});
    await deletion.start(load);
    expect(load).toHaveBeenCalledOnce();
    const session = { sim: { running: false } };
    const parts = { members, peers: { sockets: () => sockets }, session } as never;
    const roster = new Request(origin + path.replace('/delete', '/roster'), { method: 'POST' });
    expect(await deletion.answer(roster, parts)).toBeUndefined();
    expect((await deletion.answer(request(), parts))?.status).toBe(403);
    expect(deletion.gone).toBe(false);
    const owner = await members.issue('owner');
    expect((await deletion.answer(request(owner.token), parts))?.status).toBe(204);
    expect((await deletion.answer(roster, parts))?.status).toBe(410);
  });

  it('keeps the room when a running machine cannot be saved', async () => {
    const { members, pause, remove } = room(true);
    const owner = await members.issue('owner');
    pause.mockRejectedValue(new Error('Storage unavailable'));
    await expect(remove(request(owner.token))).rejects.toThrow('Storage unavailable');
    expect(values.has('room-members-v1')).toBe(true);
    expect(values.has('room-deleted-v1')).toBe(false);
  });
});
