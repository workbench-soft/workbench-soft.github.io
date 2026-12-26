import { afterEach, expect, it, vi } from 'vitest';
import { SITE_URL } from '../game/platform.ts';
import { inviteLink } from './invite-link.ts';

const room = 'p-' + 'a'.repeat(24);
const token = 'b'.repeat(64);
const path = '/games/kinetic/?room=' + room + '#invite=' + token;

afterEach(() => {
  vi.unstubAllGlobals();
});

it('shares the Games site from the native app', () => {
  vi.stubGlobal('Capacitor', { isNativePlatform: () => true });
  vi.stubGlobal('location', new URL('https://localhost/games/kinetic/'));
  expect(inviteLink(room, token)).toBe(new URL(path, SITE_URL).href);
});

it('keeps the browser origin and drops editor options and old invites', () => {
  vi.stubGlobal('location', new URL('https://games.test/games/kinetic/?new=1&mode=3d#invite=old'));
  expect(inviteLink(room, token)).toBe('https://games.test' + path);
});
