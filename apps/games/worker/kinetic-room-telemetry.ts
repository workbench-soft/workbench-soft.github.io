import { emitTelemetry, type TelemetryEvent, type TelemetryFields } from './kinetic-telemetry.ts';

// A random correlation per room object lifetime links its events without
// logging the room id, which works as a join link.
const rooms = new WeakMap<object, string>();

export function bindRoomTelemetry(...keys: object[]) {
  const room = crypto.randomUUID().replaceAll('-', '').slice(0, 12);
  for (const key of keys) rooms.set(key, room);
  return room;
}

export function roomCorrelation(key: object) {
  return rooms.get(key);
}

// Run ids are random per run; a short prefix links run_start and run_end.
export function runCorrelation(runId: string | undefined) {
  return runId?.replaceAll('-', '').slice(0, 12);
}

export function roomEvent(key: object, event: TelemetryEvent, fields: TelemetryFields = {}) {
  return emitTelemetry(event, { room: rooms.get(key), ...fields });
}
