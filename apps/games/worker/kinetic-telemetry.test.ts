import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  TELEMETRY_LIMIT_PER_MINUTE,
  TELEMETRY_TAG,
  cleanTelemetryFields,
  emitTelemetry,
  isTelemetryEvent,
  resetTelemetryForTest,
  telemetryVersion,
} from './kinetic-telemetry.ts';

const logs = () => vi.spyOn(console, 'log').mockImplementation(() => undefined);

afterEach(() => {
  vi.restoreAllMocks();
  resetTelemetryForTest();
});

describe('Kinetic structured telemetry', () => {
  it('logs one tagged object with the Worker version and allowlisted scalars', () => {
    const log = logs();
    telemetryVersion({ CF_VERSION_METADATA: { id: 'e108711d-7ef0-4a82-8d02-245fd90225c8' } });
    expect(emitTelemetry('socket_join', { sockets: 3, member: true, reason: 'socket-limit' }, { now: 0 })).toBe(true);
    expect(log).toHaveBeenCalledWith({
      tag: TELEMETRY_TAG,
      schemaVersion: 1,
      event: 'socket_join',
      version: 'e108711d-7ef0-4a82-8d02-245fd90225c8',
      sample: 1,
      sockets: 3,
      member: true,
      reason: 'socket-limit',
    });
  });

  it('drops free text, nested values, bad keys and non-finite numbers', () => {
    expect(
      cleanTelemetryFields({
        message: 'Room abc failed: secret blueprint',
        cookie: 'kinetic_member_v1=token value',
        Bad: 1,
        'nested.key': 2,
        ratio: Number.NaN,
        p95: 4.123456,
        nested: { a: 1 } as unknown as string,
        kind: 'TypeError',
      }),
    ).toEqual({ p95: 4.123, kind: 'TypeError' });
  });

  it('bounds each event per isolate window and reports drops on the next window', () => {
    const log = logs();
    for (let i = 0; i < TELEMETRY_LIMIT_PER_MINUTE + 5; i++) emitTelemetry('client_error', {}, { now: 1000 });
    expect(log).toHaveBeenCalledTimes(TELEMETRY_LIMIT_PER_MINUTE);
    expect(emitTelemetry('socket_close', {}, { now: 1000 })).toBe(true);
    expect(emitTelemetry('client_error', {}, { now: 61_000 })).toBe(true);
    expect(log).toHaveBeenLastCalledWith(expect.objectContaining({ event: 'client_error', dropped: 5 }));
    emitTelemetry('client_error', {}, { now: 61_001 });
    expect(log.mock.lastCall?.[0]).not.toHaveProperty('dropped');
  });

  it('samples before consuming the window and records the sample rate', () => {
    const log = logs();
    expect(emitTelemetry('client_error', {}, { sample: 0.25, random: () => 0.5, now: 0 })).toBe(false);
    expect(emitTelemetry('client_error', {}, { sample: 0.25, random: () => 0.1, now: 0 })).toBe(true);
    expect(log).toHaveBeenCalledOnce();
    expect(log).toHaveBeenLastCalledWith(expect.objectContaining({ sample: 0.25 }));
  });

  it('accepts only known event names and a token-shaped version id', () => {
    expect(isTelemetryEvent('run_end')).toBe(true);
    expect(isTelemetryEvent('drop_table')).toBe(false);
    const log = logs();
    telemetryVersion({ CF_VERSION_METADATA: { id: 'has spaces and; injected' } });
    telemetryVersion(undefined);
    emitTelemetry('room_start', {}, { now: 0 });
    expect(log.mock.lastCall?.[0]).toMatchObject({ version: undefined });
  });
});
