import { describe, expect, it, vi } from 'vitest';
import type { Page, Response } from 'playwright';
import { v2Credits } from './kinetic-v2-smoke-sync.ts';

const origin = 'https://games.example.test';
const room = 'a'.repeat(24);
const endpoint = origin + '/games/ws/machine/' + room + '/credits';
const body = { schemaVersion: 1, catalogVersion: 1, participantId: 'b'.repeat(36), completed: [-3] };
const response = (overrides: object = {}) =>
  ({
    url: () => endpoint,
    request: () => ({ method: () => 'POST' }),
    status: () => 200,
    finished: async () => null,
    json: async () => body,
    ...overrides,
  }) as Response;
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function page(reply: Response) {
  const waitForResponse = vi.fn<(predicate: (candidate: Response) => boolean) => Promise<Response>>(async () => reply);
  return { url: () => origin + '/games/kinetic/?room=' + room, waitForResponse } as unknown as Page;
}

describe('V2 smoke synchronization', () => {
  it('arms both exact-room POST waits before acting and waits for both response bodies', async () => {
    const bodies = [deferred<null>(), deferred<null>()];
    const pages = bodies.map((value) => page(response({ finished: () => value.promise })));
    let completed = false;
    const action = vi.fn<() => Promise<void>>(async () => {
      for (const client of pages) expect(client.waitForResponse).toHaveBeenCalledOnce();
    });
    const waiting = v2Credits(pages, action).then(() => {
      completed = true;
    });
    await Promise.resolve();
    expect(completed).toBe(false);
    const predicate = vi.mocked(pages[0].waitForResponse).mock.calls[0][0] as (candidate: Response) => boolean;
    expect(predicate(response())).toBe(true);
    expect(predicate(response({ url: () => endpoint.replace(origin, 'https://other.test') }))).toBe(false);
    expect(predicate(response({ url: () => endpoint.replace(room, 'c'.repeat(24)) }))).toBe(false);
    expect(predicate(response({ request: () => ({ method: () => 'GET' }) }))).toBe(false);
    bodies[0].resolve(null);
    await Promise.resolve();
    expect(completed).toBe(false);
    bodies[1].resolve(null);
    await waiting;
    expect(completed).toBe(true);
  });

  it.each([
    { status: () => 500 },
    { finished: async () => new Error('response aborted') },
    { json: async () => ({ ...body, completed: [-1] }) },
  ])('rejects failed transfers and invalid credit responses', async (overrides) => {
    await expect(v2Credits([page(response(overrides))], async () => {})).rejects.toThrow(/credit/i);
  });

  it('preserves action failures instead of treating a successful credit request as a pass', async () => {
    await expect(
      v2Credits([page(response())], async () => {
        throw new Error('reload failed');
      }),
    ).rejects.toThrow('reload failed');
  });
});
