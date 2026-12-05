import { afterEach, describe, expect, it, vi } from 'vitest';
import { draftId, draftLink, localRoom, rememberDraft, resumeLocalRoute } from './local-route.ts';
import { roomLink } from './room-address.ts';
import { rememberRoom } from './room-resume.ts';

const id = '11111111-1111-4111-8111-111111111111';
afterEach(() => vi.unstubAllGlobals());
describe('Independent local project addresses', () => {
  it('resumes a successfully visited local project only when no explicit destination is provided', () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
    const base = 'https://games.example/games/kinetic/';
    rememberDraft(id);
    expect(draftId(resumeLocalRoute(new URL(base)))).toBe(id);
    for (const query of ['?new=1', '?room=explicit', '?draft=invalid']) {
      const url = new URL(base + query);
      expect(resumeLocalRoute(url)).toBe(url);
    }
    rememberRoom('a'.repeat(24));
    expect(resumeLocalRoute(new URL(base)).search).toBe('');
  });
  it('opens a local project without carrying room or invitation credentials', () => {
    const url = new URL('https://games.example/games/kinetic/?room=p-123&new=1#invite=secret');
    const local = draftLink(url, id);
    expect(local.search).toBe('?draft=' + id);
    expect(local.hash).toBe('');
    expect(draftId(local)).toBe(id);
    expect(localRoom('local-' + id)).toBe(true);
    expect(url.searchParams.get('room')).toBe('p-123');
  });
  it('clears local routing when opening an explicit online workshop', () => {
    const online = roomLink(new URL('https://games.example/games/kinetic/?draft=' + id), 'abcdef');
    expect(online.search).toBe('?room=abcdef');
  });
  it('recognizes an invalid local address without falling back to a room', () => {
    const url = new URL('https://games.example/games/kinetic/?draft=invalid&room=123');
    expect(url.searchParams.has('draft')).toBe(true);
    expect(draftId(url)).toBeUndefined();
    expect(() => draftLink(url, 'invalid')).toThrow('Invalid local draft');
  });
});
