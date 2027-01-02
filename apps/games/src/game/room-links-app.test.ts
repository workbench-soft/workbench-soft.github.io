import { beforeEach, describe, expect, it, vi } from 'vitest';

const app = vi.hoisted(() => ({ launch: '', opened: [] as ((event: { url: string }) => void)[] }));
vi.mock('@capacitor/app', () => ({
  App: {
    getLaunchUrl: async () => {
      if (app.launch === 'failed') throw new Error('Launch URL unavailable');
      return app.launch ? { url: app.launch } : undefined;
    },
    addListener: async (_: string, open: (event: { url: string }) => void) => app.opened.push(open),
  },
}));

const { followRoomLinks } = await import('./room-links.ts');
const link = (code: string) => `https://games.workbench-soft.com/games/r/${code}`;
const HOME = '/games/index.html';
let address = { pathname: HOME, search: '', href: '' };

async function load(path: string): Promise<string> {
  const { pathname, search } = new URL(path, 'https://localhost');
  address = { pathname, search, href: '' };
  const goTo = (url: string) => void (address.href = url);
  vi.stubGlobal('location', { ...address, assign: goTo, replace: goTo });
  app.opened = [];
  await followRoomLinks();
  return address.href;
}

function start(launch = '') {
  app.launch = launch;
  const stored = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
}

describe('room links in the apps', () => {
  beforeEach(() => vi.stubGlobal('Capacitor', { isNativePlatform: () => true }));

  it('opens the launch link once, so the logo and Back leave the room', async () => {
    start(link('ABCDEF'));
    expect(await load(HOME)).toBe('/games/room/?code=ABCDEF');
    expect(await load('/games/room/index.html?code=ABCDEF')).toBe('');
    expect(await load(HOME)).toBe('');
    expect(await load('/games/clue-duel/index.html')).toBe('');
  });

  it('opens the launch link again after the app closed', async () => {
    start(link('ABCDEF'));
    await load(HOME);
    start(link('ABCDEF'));
    expect(await load(HOME)).toBe('/games/room/?code=ABCDEF');
  });

  it('opens a second link that reaches the running app, on any page', async () => {
    start(link('ABCDEF'));
    await load(HOME);
    for (const page of [HOME, '/games/room/index.html?code=ABCDEF']) {
      await load(page);
      app.opened[0]({ url: link('GHJKMN') });
      expect(address.href).toBe('/games/room/?code=GHJKMN');
    }
  });

  it('keeps the page of a room when its own link opens again', async () => {
    start();
    await load('/games/room/index.html?code=ABCDEF');
    app.opened[0]({ url: link('ABCDEF') });
    expect(address.href).toBe('');
  });

  it('opens a Kinetic invite once and switches rooms on a second link', async () => {
    const site = 'https://games.workbench-soft.com';
    const first = '/games/kinetic/?room=p-' + 'a'.repeat(24) + '#invite=' + 'b'.repeat(64);
    const second = '/games/kinetic/?room=' + 'c'.repeat(24);
    start(site + first);
    expect(await load(HOME)).toBe(first);
    expect(await load(first)).toBe('');
    app.opened[0]({ url: site + second });
    expect(address.href).toBe(second);
    await load(second);
    app.opened[0]({ url: site + second });
    expect(address.href).toBe('');
  });

  it.each(['getItem', 'setItem', 'getLaunchUrl'])('keeps live Kinetic links when %s fails', async (method) => {
    start(method === 'getLaunchUrl' ? 'failed' : link('ABCDEF'));
    vi.stubGlobal('sessionStorage', {
      getItem: () => null,
      [method]: () => {
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
    expect(await load(HOME)).toBe('');
    const path = '/games/kinetic/?room=' + 'c'.repeat(24);
    app.opened[0]({ url: 'https://games.workbench-soft.com' + path });
    expect(address.href).toBe(path);
  });
});
