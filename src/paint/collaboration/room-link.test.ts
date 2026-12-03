import { describe, expect, it } from 'vitest';
import { createRoomId, createRoomLink, readRoomLink, validateProviderUrl } from './room-link';
import { createSessionState } from './session-state';

describe('Paint collaboration links and session state', () => {
  it('creates independent opaque room IDs and keeps them in URL fragments', () => {
    const room = createRoomId();
    expect(room).toMatch(/^[a-f0-9]{32}$/);
    expect(createRoomId()).not.toBe(room);
    const original = new URL('https://workbench-soft.com/paint/');
    const link = createRoomLink(original, room);
    expect(readRoomLink(link)).toBe(room);
    expect(link.search).toBe('');
    expect(original.hash).toBe('');
    expect(readRoomLink(original)).toBeNull();
    expect(() => readRoomLink(new URL('https://workbench-soft.com/paint/#room=invalid'))).toThrow();
  });

  it('rejects insecure remote connections and embedded credentials', () => {
    expect(validateProviderUrl('wss://example.com/paint/')).toBe('wss://example.com/paint');
    expect(validateProviderUrl('ws://localhost:1234')).toBe('ws://localhost:1234');
    expect(() => validateProviderUrl('ws://example.com')).toThrow();
    expect(() => validateProviderUrl('wss://user:pass@example.com')).toThrow();
    expect(() => validateProviderUrl('wss://example.com/?token=secret')).toThrow();
  });

  it('keeps connection state independent per session and does not store raster pixels', () => {
    const first = createSessionState();
    const second = createSessionState();
    first.setState({ connection: 'connected', synced: true });
    expect(first.getState()).toMatchObject({ connection: 'connected', synced: true });
    expect(second.getState()).toMatchObject({ connection: 'disconnected', synced: false });
    expect(first.getState()).not.toHaveProperty('pixels');
  });
});
