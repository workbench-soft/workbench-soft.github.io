import assert from 'node:assert/strict';
import { cpus, platform, release } from 'node:os';
import { roomBudgetMisses } from './paint-perf-room-budget.mjs';
import { openRoom } from './paint-perf-room-fixture.mjs';
import { measureFlood, measurePresence } from './paint-perf-room-presence.mjs';
import { measureReplay, measureRetry } from './paint-perf-room-replay.mjs';
import { poolRooms } from './paint-perf-room-report.mjs';
import { measureStrokes } from './paint-perf-room-strokes.mjs';

async function measureRoom() {
  const room = await openRoom(7);
  try {
    const presence = await measurePresence(room.peers);
    const flood = await measureFlood(room.peers);
    const small = await measureStrokes(room, 15);
    const retryMs = [await measureRetry(room, small.last)];
    const replay = [await measureReplay(room, 5)];
    await room.reconnect();
    const full = await measureStrokes(room, 45, 15);
    retryMs.push(await measureRetry(room, full.last));
    replay.push(await measureReplay(room, 5));
    return { presence, flood, strokes: [small.summary, full.summary], retryMs, replay };
  } finally {
    await room.close();
  }
}

const print = (value) => console.log(JSON.stringify(value, null, 2));
print({ os: platform() + ' ' + release(), cpu: cpus()[0]?.model, logicalCpus: cpus().length, node: process.version });
const rooms = [];
for (let run = 0; run < Number(process.env.PAINT_ROOM_RUNS ?? 3); run++) rooms.push(await measureRoom());
const report = poolRooms(rooms);
print(report);
assert.deepEqual(roomBudgetMisses(report), [], 'room traffic stays within its budgets');
