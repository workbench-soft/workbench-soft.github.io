import { createReplayDocument } from '../shared/machine-replay-document.ts';
import { serializeControlledRun } from '../shared/machine-run-checkpoint.ts';
import { RunTimebase } from '../shared/machine-run-timebase.ts';
import type { RoomRecord } from '../shared/machine-room-record.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';

export async function replayFixture(ticks = 8) {
  const record: RoomRecord = {
    schemaVersion: 1,
    rev: 2,
    level: -1,
    won: false,
    design: { parts: [{ id: 'ball', kind: 'ball', x: 300, y: 100, a: 0 }], links: [] },
  };
  const clock = new RunTimebase();
  for (let i = 0; i < ticks; i++) clock.manualStep();
  const saved = (await serializeControlledRun(record, clock, ticks))!;
  return createReplayDocument(record, saved, 'Recorded machine');
}
export function previewIndex(): ReplayIndex {
  return {
    ticks: new Uint16Array([0, 4, 8]),
    poses: new Float32Array([100, 200, 0, 1, 0, 0, 104, 208, 0.4, 2, 0, 0, 108, 216, 0.8, 3, 0, 0]),
    signals: new Uint8Array([0, 1, 0]),
    parts: 1,
    frames: 3,
    won: false,
  };
}
