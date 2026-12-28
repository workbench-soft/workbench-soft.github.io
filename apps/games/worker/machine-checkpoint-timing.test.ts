import { afterEach, expect, it, vi } from 'vitest';
import { bindCheckpointTiming, timedRoomWrite } from './machine-checkpoint-timing.ts';
import { crowd } from './machine-membership-fixture.ts';
import { resetTelemetryForTest } from './kinetic-telemetry.ts';

afterEach(() => {
  vi.restoreAllMocks();
  resetTelemetryForTest();
});

function fixture() {
  const put = vi.fn<(values: Record<string, unknown>) => Promise<void>>().mockResolvedValue(undefined);
  const storage = { put, get: async () => new Map<string, unknown>() };
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  return { put, storage, log };
}

it.each([2, 4, 12])('records storage latency for %i participants without serializing the save', async (size) => {
  const { put, storage, log } = fixture();
  bindCheckpointTiming(storage, crowd(size));
  const entries = { design: 'private-blueprint' };
  vi.spyOn(Date, 'now').mockReturnValueOnce(100).mockReturnValue(113);
  await timedRoomWrite(storage, entries, 'checkpoint', true);
  expect(put).toHaveBeenCalledOnce();
  expect(put.mock.calls[0][0]).toBe(entries);
  expect(log).toHaveBeenCalledWith(
    expect.objectContaining({ event: 'room_write', participants: size, sockets: size, writeMs: 13, ok: true }),
  );
  expect(JSON.stringify(log.mock.calls)).not.toContain('private-blueprint');
});

it('counts two connections from the same participant once and preserves write errors', async () => {
  const { put, storage, log } = fixture();
  const [socket] = crowd(1).sockets();
  bindCheckpointTiming(storage, { sockets: () => [socket, socket] });
  const failure = new Error('quota');
  put.mockRejectedValueOnce(failure);
  await expect(timedRoomWrite(storage, {}, 'control', false)).rejects.toBe(failure);
  expect(log).toHaveBeenCalledWith(expect.objectContaining({ participants: 1, sockets: 2, ok: false }));
});

it('keeps the original write result when telemetry is unavailable', async () => {
  const { storage, put, log } = fixture();
  bindCheckpointTiming(storage, crowd(2));
  log.mockImplementation(() => {
    throw new Error('offline');
  });
  await timedRoomWrite(storage, {}, 'room', true);
  expect(put).toHaveBeenCalledOnce();
});
