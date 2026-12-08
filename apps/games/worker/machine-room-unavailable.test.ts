import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  classifyRoomFailure,
  fetchRoomBoundary,
  isRoomFailure,
  ROOM_FAILURE_HEADER,
} from './machine-room-unavailable.ts';

afterEach(() => vi.restoreAllMocks());

describe('Room Durable Object failure boundary', () => {
  it.each([
    ['Exceeded the account spending cap for Durable Objects', 'spending-cap'],
    ['database or disk is full: SQLITE_FULL', 'storage-full'],
    ['Durable Object storage operation exceeded timeout', 'storage-timeout'],
    ['Your account is doing too many concurrent storage operations', 'storage-load'],
    ['Your account is generating too much load on Durable Objects', 'account-load'],
    ['Durable Object daily limit exceeded', 'quota'],
    ['Durable Object is overloaded', 'overloaded'],
    ['Unexpected internal exception with private details', 'unexpected'],
  ] as const)('classifies known failures without returning the message', (message, expected) => {
    expect(classifyRoomFailure(new Error(message))).toBe(expected);
    expect(isRoomFailure(expected)).toBe(true);
  });

  it('honors documented runtime failure properties without retrying', () => {
    expect(classifyRoomFailure(Object.assign(new Error('internal error'), { overloaded: true }))).toBe('overloaded');
    expect(classifyRoomFailure(Object.assign(new Error('disconnected'), { retryable: true }))).toBe('retryable');
    expect(classifyRoomFailure(new TypeError('private'))).toBe('type-error');
    expect(classifyRoomFailure(new ReferenceError('private'))).toBe('reference-error');
    expect(isRoomFailure('private internal text')).toBe(false);
  });

  it.each([200, 403, 500])('preserves the original response with status %i', async (status) => {
    const response = new Response(null, { status });
    const call = vi.fn<() => Promise<Response>>(async () => response);
    expect(await fetchRoomBoundary(call)).toBe(response);
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('returns a non-cacheable unavailable response without leaking or replaying a failed call', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const call = vi.fn<() => Promise<Response>>(async () => {
      throw new Error('SQLITE_FULL: private database name');
    });
    const response = await fetchRoomBoundary(call);
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get(ROOM_FAILURE_HEADER)).toBe('storage-full');
    expect(await response.text()).toBe('Room service unavailable');
    expect(log).toHaveBeenCalledWith('KINETIC_ROOM_UNAVAILABLE', 'storage-full');
    expect(call).toHaveBeenCalledTimes(1);
  });
});
