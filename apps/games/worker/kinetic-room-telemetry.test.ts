import { afterEach, describe, expect, it, vi } from 'vitest';
import { admitRoomSocket } from './machine-member-socket.ts';
import { MachinePeers } from './machine-peers.ts';
import { RoomMembers } from './machine-room-members.ts';
import { RunMetrics } from './machine-run-metrics.ts';
import { bindRoomTelemetry, roomCorrelation, roomEvent, runCorrelation } from './kinetic-room-telemetry.ts';
import { resetTelemetryForTest } from './kinetic-telemetry.ts';

const room = 'b'.repeat(24);
const quiet = () => vi.spyOn(console, 'info').mockImplementation(() => undefined);
const events = () => vi.spyOn(console, 'log').mockImplementation(() => undefined);
const logged = (log: ReturnType<typeof events>) => log.mock.calls.map(([value]) => value as Record<string, unknown>);

afterEach(() => {
  vi.restoreAllMocks();
  resetTelemetryForTest();
});

describe('Kinetic room telemetry', () => {
  it('shares one random correlation between bound room objects and hides the room id', () => {
    const peers = {};
    const sim = {};
    const id = bindRoomTelemetry(peers, sim);
    expect(id).toMatch(/^[a-f0-9]{12}$/);
    expect(roomCorrelation(sim)).toBe(id);
    expect(runCorrelation('0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0')).toBe('0f1e2d3c4b5a');
    const log = events();
    roomEvent(peers, 'room_start', { sockets: 0 });
    expect(JSON.stringify(logged(log))).not.toContain(room);
    expect(logged(log)[0]).toMatchObject({ event: 'room_start', room: id, sockets: 0 });
  });

  it('logs a rejected anonymous private socket with its status and reason only', async () => {
    const log = events();
    const peers = new MachinePeers({ getWebSockets: () => [] } as unknown as DurableObjectState);
    const id = bindRoomTelemetry(peers);
    const members = new RoomMembers({ get: async () => new Map(), put: async () => undefined });
    const request = new Request('https://games.example.test/games/ws/machine-private/' + room, {
      headers: { Origin: 'https://games.example.test' },
    });
    const response = await admitRoomSocket(request, members, peers, vi.fn());
    expect(response.status).toBe(403);
    expect(logged(log)).toEqual([
      expect.objectContaining({ event: 'socket_reject', room: id, reason: 'membership', status: 403, sockets: 0 }),
    ]);
    expect(JSON.stringify(logged(log))).not.toContain(room);
  });

  it('logs one run_start and one run_end per running segment across metric windows', () => {
    quiet();
    const log = events();
    const metrics = new RunMetrics();
    const runId = '11111111-2222-4333-8444-555555555555';
    metrics.start(0, runId);
    metrics.start(10, runId);
    metrics.tick(1);
    metrics.frame(0, 500, 1000);
    metrics.frame(0, 700, 15_000);
    metrics.tick(1);
    metrics.flush('stop', 16_000);
    metrics.flush('stop', 17_000);
    expect(logged(log)).toEqual([
      expect.objectContaining({ event: 'run_start', run: '111111112222' }),
      expect.objectContaining({
        event: 'run_end',
        run: '111111112222',
        segmentMs: 16_000,
        ticks: 2,
        payloadBytes: 1200,
      }),
    ]);
  });
});
