import { describe, expect, it, vi } from 'vitest';
import { createSmartRequestQueue, type SmartQueuedRequest } from '../paint/engine/smart-request-queue';

function prompt(id: number, rgba?: Uint8Array): SmartQueuedRequest<Uint8Array> {
  return { id, key: 'a', w: 1, h: 1, x: 0, y: 0, method: 'ai', rgba };
}

describe('Paint smart request queue', () => {
  it('reuses the newest transferred image even when the first queued click is superseded', async () => {
    const requests: { id: number; rgba?: Uint8Array }[] = [];
    const queue = createSmartRequestQueue<Uint8Array>(
      (request) => requests.push(request),
      (_, error) => {
        throw error;
      },
    );
    const rgba = new Uint8Array([255, 0, 0, 255]);
    queue.push(prompt(1, rgba));
    queue.push(prompt(2));
    await queue.drain();
    expect(requests).toHaveLength(1);
    expect(requests[0].id).toBe(2);
    expect(requests[0].rgba).toBe(rgba);
  });

  it('skips superseded queued AI inference requests', async () => {
    const requests: number[] = [];
    const queue = createSmartRequestQueue<Uint8Array>(
      ({ id }) => requests.push(id),
      (_, error) => {
        throw error;
      },
    );
    queue.push(prompt(1, new Uint8Array([255, 0, 0, 255])));
    queue.push(prompt(2));
    queue.push(prompt(3));
    await queue.drain();
    expect(requests).toEqual([3]);
  });

  it('reports a thrown result with its retained frame and continues with the next request', async () => {
    const failure = new Error('Inference failed');
    const failed = vi.fn();
    const calls: number[] = [];
    const queue = createSmartRequestQueue<Uint8Array>(({ id }) => {
      calls.push(id);
      if (id === 1) throw failure;
    }, failed);
    const rgba = new Uint8Array([255, 0, 0, 255]);
    queue.push(prompt(1, rgba));
    await queue.drain();
    expect(failed).toHaveBeenCalledWith(prompt(1, rgba), failure);
    queue.push(prompt(2));
    await queue.drain();
    expect(calls).toEqual([1, 2]);
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('does not report a superseded in-flight rejection as an error for a newer prompt', async () => {
    let reject: (error: Error) => void = () => {
      throw new Error('Request did not start');
    };
    const failed = vi.fn();
    const calls: number[] = [];
    const queue = createSmartRequestQueue<Uint8Array>(({ id }) => {
      calls.push(id);
      return id === 1
        ? new Promise((_, rejectRequest) => {
            reject = rejectRequest;
          })
        : undefined;
    }, failed);
    queue.push(prompt(1, new Uint8Array(4)));
    await Promise.resolve();
    queue.push(prompt(2));
    reject(new Error('Old inference failed'));
    await queue.drain();
    expect(calls).toEqual([1, 2]);
    expect(failed).not.toHaveBeenCalled();
  });
});
