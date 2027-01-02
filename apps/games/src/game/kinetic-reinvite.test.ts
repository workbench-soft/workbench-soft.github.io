import { afterEach, expect, it, vi } from 'vitest';
import { followRoomLinks } from './room-links.ts';

const app = vi.hoisted(() => ({ launch: '', open: (_event: { url: string }) => {} }));
vi.mock('@capacitor/app', () => ({
  App: {
    getLaunchUrl: async () => (app.launch ? { url: app.launch } : undefined),
    addListener: async (_: string, open: typeof app.open) => {
      app.open = open;
    },
  },
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

it.each(['launch', 'running'])('restarts membership on a fresh same-room invite at %s', async (when) => {
  const pathname = '/games/kinetic/';
  const search = '?room=p-' + 'a'.repeat(24);
  const hash = '#invite=' + 'b'.repeat(64);
  const url = 'https://games.workbench-soft.com' + pathname + search + hash;
  const reload = vi.fn<Location['reload']>();
  const replaceState = vi.fn<History['replaceState']>();
  const navigate = vi.fn<Location['assign']>();
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
  vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: vi.fn<Storage['setItem']>() });
  vi.stubGlobal('history', { replaceState });
  vi.stubGlobal('location', { pathname, search, hash: '', reload, replace: navigate, assign: navigate });
  app.launch = when === 'launch' ? url : '';
  await followRoomLinks();
  if (when === 'running') app.open({ url });
  expect(replaceState).toHaveBeenCalledWith(null, '', pathname + search + hash);
  expect(reload).toHaveBeenCalledOnce();
  expect(navigate).not.toHaveBeenCalled();
  location.hash = hash;
  app.open({ url });
  expect(reload).toHaveBeenCalledOnce();
});
