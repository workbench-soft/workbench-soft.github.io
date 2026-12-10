import { describe, expect, it, vi } from 'vitest';

vi.mock('./room-object.ts', () => ({ RoomObject: vi.fn<() => void>() }));
vi.mock('./machine-room.ts', () => ({ MachineRoom: vi.fn<() => void>() }));
vi.mock('./machine-profile-object.ts', () => ({ MachineProfile: vi.fn<() => void>() }));

type Handler = { fetch: (request: Request, env: unknown) => Promise<Response> };
const { default: worker } = (await import('./index.ts')) as unknown as { default: Handler };

const SITE = 'https://games.workbench-soft.com';
const ROOM = 'a1'.repeat(12);

function namespace() {
  const fetch = vi.fn<(request: Request) => Promise<Response>>(async () => new Response('object'));
  return {
    idFromName: vi.fn<(name: string) => string>((name) => name),
    get: vi.fn<(id: string) => { fetch: typeof fetch }>(() => ({ fetch })),
    fetch,
  };
}

async function send(path: string, init: { method?: string; origin?: string | null; upgrade?: boolean } = {}) {
  const env = { ROOMS: namespace(), MACHINES: namespace(), PROFILES: namespace(), ASSETS: namespace() };
  const headers = new Headers();
  if (init.origin !== null) headers.set('Origin', init.origin ?? SITE);
  if (init.upgrade) headers.set('Upgrade', 'websocket');
  const response = await worker.fetch(new Request(SITE + path, { method: init.method ?? 'GET', headers }), env);
  const reached = env.ROOMS.fetch.mock.calls.length + env.MACHINES.fetch.mock.calls.length;
  return { status: response.status, reached: reached + env.PROFILES.fetch.mock.calls.length, env };
}

const evil = 'https://evil.example';
// Every denied row must answer before any Durable Object is resolved.
const denied: [string, string, Parameters<typeof send>[1], number][] = [
  ['public room socket from another site', `/games/ws/machine/${ROOM}`, { origin: evil, upgrade: true }, 403],
  ['public room socket from a sandboxed frame', `/games/ws/machine/${ROOM}`, { origin: 'null', upgrade: true }, 403],
  ['public room without upgrade', `/games/ws/machine/${ROOM}`, {}, 426],
  ['membership from another site', `/games/ws/machine/${ROOM}/membership`, { method: 'POST', origin: evil }, 403],
  ['credits from another site', `/games/ws/machine/${ROOM}/credits`, { method: 'POST', origin: evil }, 403],
  ['legacy room socket from another site', '/games/ws/ABCDEF', { origin: evil, upgrade: true }, 403],
  ['legacy room without upgrade', '/games/ws/ABCDEF', {}, 426],
  ['private create from another site', '/games/ws/machine-private/create', { method: 'POST', origin: evil }, 403],
  ['private create without origin', '/games/ws/machine-private/create', { method: 'POST', origin: null }, 403],
  ['private create by GET', '/games/ws/machine-private/create', {}, 403],
  ['private fork from another site', '/games/ws/machine-private/fork', { method: 'POST', origin: evil }, 403],
  ['private socket without origin', `/games/ws/machine-private/${ROOM}`, { origin: null, upgrade: true }, 403],
  ['private socket without upgrade', `/games/ws/machine-private/${ROOM}`, {}, 426],
  ['private invite by GET', `/games/ws/machine-private/${ROOM}/invite`, {}, 405],
  [
    'private revoke from another site',
    `/games/ws/machine-private/${ROOM}/revoke`,
    { method: 'POST', origin: evil },
    403,
  ],
  ['private unknown action', `/games/ws/machine-private/${ROOM}/delete`, { method: 'POST' }, 404],
  ['disabled profile API', '/games/profile/kinetic/create', { method: 'POST' }, 404],
  ['disabled room profile link', `/games/ws/machine/${ROOM}/profile-link`, { method: 'POST' }, 404],
];

describe('Route security matrix', () => {
  it.each(denied)('refuses %s', async (_name, path, init, status) => {
    const result = await send(path, init);
    expect(result.status).toBe(status);
    expect(result.reached).toBe(0);
  });

  it.each([`/games/ws/machine/${ROOM.slice(1)}`, `/games/ws/machine/${ROOM.toUpperCase()}`, '/games/ws/machine/../x'])(
    'serves malformed room id %s as a static asset, never as a room',
    async (path) => {
      const result = await send(path, { upgrade: true });
      expect(result.reached).toBe(0);
      expect(result.env.ASSETS.fetch).toHaveBeenCalledOnce();
    },
  );

  it('admits same-origin room traffic, so the matrix tests real gates', async () => {
    expect((await send(`/games/ws/machine/${ROOM}`, { upgrade: true })).reached).toBe(1);
    expect((await send(`/games/ws/machine/${ROOM}`, { origin: null, upgrade: true })).reached).toBe(1);
    expect((await send(`/games/ws/machine/${ROOM}/membership`, { method: 'POST' })).reached).toBe(1);
    expect((await send('/games/ws/machine-private/create', { method: 'POST' })).reached).toBe(1);
    expect((await send(`/games/ws/machine-private/${ROOM}/invite`, { method: 'POST' })).reached).toBe(1);
  });
});
