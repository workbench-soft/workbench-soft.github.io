import { afterEach, describe, expect, it, vi } from 'vitest';
import { CUSTOM_BODY_TIMEOUT_MS, readCustomOwnerBody } from './machine-custom-owner-body.ts';

const origin = 'https://games.example.test';
const encoder = new TextEncoder();

function request(body: ReadableStream<Uint8Array>, signal?: AbortSignal) {
  // Node's Fetch implementation requires duplex for streaming request bodies.
  const init = { method: 'POST', body, signal, duplex: 'half' as const };
  return new Request(origin, init);
}

afterEach(() => vi.useRealTimers());

describe('Bounded custom request body', () => {
  it('decodes split UTF-8 and refuses excess bytes and non-object JSON', async () => {
    const bytes = encoder.encode(JSON.stringify({ title: '橋' }));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    });
    expect(await readCustomOwnerBody(request(body), bytes.length)).toEqual({ title: '橋' });
    await expect(readCustomOwnerBody(new Request(origin, { method: 'POST', body: '{}' }), 1)).rejects.toThrow(
      'too large',
    );
    await expect(readCustomOwnerBody(new Request(origin, { method: 'POST', body: '[]' }))).rejects.toThrow(
      'Invalid JSON',
    );
  });

  it('releases a stalled stream by the total deadline even when cancellation never settles', async () => {
    vi.useFakeTimers();
    const cancel = vi.fn<() => Promise<void>>(() => new Promise<void>(() => undefined));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('{}'));
      },
      cancel,
    });
    const incoming = request(body);
    await Promise.all([
      expect(readCustomOwnerBody(incoming)).rejects.toThrow('timed out'),
      vi.advanceTimersByTimeAsync(CUSTOM_BODY_TIMEOUT_MS),
    ]);
    expect(cancel).toHaveBeenCalledOnce();
    expect(incoming.body?.locked).toBe(false);
  });

  it('stops reading immediately on request abort and clears the deadline', async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const cancel = vi.fn<() => void>();
    const incoming = request(new ReadableStream<Uint8Array>({ cancel }), controller.signal);
    const reading = readCustomOwnerBody(incoming);
    controller.abort(new Error('client disconnected'));
    await expect(reading).rejects.toThrow('client disconnected');
    expect(cancel).toHaveBeenCalledOnce();
    expect(incoming.body?.locked).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});
