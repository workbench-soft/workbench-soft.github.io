import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { clearWorkshop, rememberWorkshop, resumeWorkshop } from './phone-resume.ts';
import { validRoom } from './room-resume.ts';

const room = 'p-' + 'a'.repeat(24);
const draft = '12345678-1234-4123-8123-123456789012';

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true, getPlatform: () => 'android' });
  vi.stubGlobal('localStorage', {
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
    getItem: (key: string) => data.get(key) ?? null,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('restores the last workshop once without carrying an invite', () => {
  rememberWorkshop('draft', draft);
  rememberWorkshop('room', room);
  expect(resumeWorkshop(validRoom)).toBe('/games/kinetic/?room=' + room + '&resume=1');
  expect(resumeWorkshop(validRoom)).toBeNull();
});

it('can restore a local draft and respects leaving the editor', () => {
  rememberWorkshop('draft', draft);
  expect(resumeWorkshop(validRoom)).toBe('/games/kinetic/?draft=' + draft);
  rememberWorkshop('room', room);
  clearWorkshop();
  expect(resumeWorkshop(validRoom)).toBeNull();
});

it('discards damaged destinations and stays on the menu if storage is blocked', () => {
  rememberWorkshop('room', room + '#invite=bad');
  expect(resumeWorkshop(validRoom)).toBeNull();
  vi.stubGlobal('localStorage', undefined);
  expect(resumeWorkshop(validRoom)).toBeNull();
});

vi.mock('@capacitor/app', () => ({
  App: { getLaunchUrl: async () => undefined, addListener: async () => undefined },
}));

it.each(['/games/kinetic/index.html', '/games/kinetic/'])(
  'resumes on Android cold start at %s only once',
  async (pathname) => {
    const { followRoomLinks } = await import('../game/room-links.ts');
    const replace = vi.fn<(url: string) => void>();
    vi.stubGlobal('location', { pathname, search: '', replace });
    const session = new Map<string, string>();
    vi.stubGlobal('sessionStorage', { getItem: session.get.bind(session), setItem: session.set.bind(session) });
    rememberWorkshop('draft', draft);
    await followRoomLinks();
    expect(replace).toHaveBeenCalledWith('/games/kinetic/?draft=' + draft);
    rememberWorkshop('room', room);
    await followRoomLinks();
    expect(replace).toHaveBeenCalledTimes(1);
    expect(resumeWorkshop(validRoom)).toBeNull();
  },
);
