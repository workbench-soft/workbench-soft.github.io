import { privatePath } from '../../worker/machine-private-path.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { levelBlueprint } from './machine-levels.ts';

const origin = 'https://games.example.test';
export const path = privatePath('a'.repeat(24)) + '/bootstrap-fork';
export const payload = { schemaVersion: 1, catalogVersion: 1, level: 0, design: levelBlueprint(0), won: true };

export function request(body: unknown = payload, from = origin) {
  return new Request(origin + path, { method: 'POST', headers: { Origin: from }, body: JSON.stringify(body) });
}

export async function setup() {
  const values = new Map<string, unknown>();
  let fail = false;
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      if (fail) throw new Error('Storage unavailable');
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  const members = new RoomMembers(storage);
  const session = new MachineRoomSession(storage);
  await session.load();
  return { members, session, storage, failWrites: (value: boolean) => (fail = value) };
}
