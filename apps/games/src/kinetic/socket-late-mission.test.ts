import { expect, it, vi } from 'vitest';
import { inMissionOrder } from './mission-data-gate.ts';
import { socketMessages } from './socket-messages.ts';
import type { watchSocket } from './socket-liveness.ts';
import type { EditorState } from './state.ts';

const mission = vi.hoisted(() => ({ arrive: () => {}, waits: false }));
vi.mock('./mission-data.ts', () => ({
  MISSION_DATA_EVENT: 'data',
  missionDataReady: () => false,
  untilMissionData: () => {
    mission.waits = true;
    return new Promise<void>((resolve) => (mission.arrive = resolve));
  },
}));
vi.mock('./connection-message.ts', () => ({
  receiveRoomMessage: (s: EditorState, msg: { level?: number }, socket: WebSocket) =>
    inMissionOrder(socket, msg.level, () => (s.connected = msg.level !== undefined)),
}));

// A guest's snapshot waits for the mission data. The sync timer must still learn that it was applied,
// or it closes a healthy socket 15 seconds after the guest joined.
it('reports the snapshot as synchronized once the late mission data applied it', async () => {
  const synchronized = vi.fn<() => void>();
  const liveness = { welcome: vi.fn<() => void>(), synchronized } as unknown as ReturnType<typeof watchSocket>;
  const socket = { readyState: 1 } as WebSocket;
  const s = { socket, connected: false } as EditorState;
  const receive = socketMessages(s, socket, liveness, () => true);
  receive({ data: JSON.stringify({ t: 'welcome', id: 'guest' }) });
  receive({ data: JSON.stringify({ t: 'state', level: 0 }) });
  await vi.waitFor(() => expect(mission.waits).toBe(true));
  expect(synchronized).not.toHaveBeenCalled();
  mission.arrive();
  await vi.waitFor(() => expect(synchronized).toHaveBeenCalledTimes(1));
  expect(s.connected).toBe(true);
});
