import { afterEach, expect, it, vi } from 'vitest';
import { kineticPage } from './kinetic-link.ts';

const site = 'https://games.workbench-soft.com';
const path = '/games/kinetic/?room=';
const room = 'a'.repeat(24);
const link = site + path + room;
const invite = '#invite=' + 'b'.repeat(64);

afterEach(() => {
  vi.unstubAllGlobals();
});

it('keeps only the destination room when an editor shares a URL', () => {
  vi.stubGlobal('location', new URL('https://localhost/games/'));
  expect(kineticPage(link + '&new=1&draft=x')).toBe(path + room);
});

it('allows a fresh invitation in the same room without repeating it', () => {
  const page = path + 'p-' + room;
  vi.stubGlobal('location', new URL('https://localhost' + page));
  expect(kineticPage(site + page + invite)).toBe(page + invite);
  vi.stubGlobal('location', new URL('https://localhost' + page + invite));
  expect(kineticPage(site + page + invite)).toBeNull();
});

it.each([
  link.replace('https:', 'http:'),
  link.replace('.com/', '.com.example/'),
  link.replace('.com/', '.com@elsewhere.test/'),
  link.replace('kinetic/', 'kinetic/other/'),
  link + '&room=' + room,
  link + '&invite=abc',
  link + invite,
  site + path + 'p-' + room + '#invite=bad',
  site + path + 'p-' + room + invite + '&invite=abc',
  site + path + 'local-' + room,
  site + path,
  'invalid',
])('ignores unsupported links (%#)', (url) => {
  expect(kineticPage(url)).toBeNull();
});
