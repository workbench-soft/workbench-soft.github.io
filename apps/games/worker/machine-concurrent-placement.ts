import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import { isPart } from '../src/shared/machine.ts';
import { copyPart } from '../src/shared/machine-part-settings.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { snapToSocket } from '../src/shared/machine-terrain-placement.ts';
import { constructionBlocker } from '../src/shared/machine-construction-blocker.ts';

/** Recheck a concurrent-capable placement against the current authoritative bodies. */
export function concurrentPlacementBlocked(record: RoomRecord, edit: Command): boolean {
  if (edit.t !== 'put' || !isPart(edit.part)) return false;
  const { design, level } = record;
  const stage = getLevel(level);
  const raw = copyPart(edit.part);
  const part = stage ? snapToSocket(stage, raw, design.parts) : raw;
  return !!constructionBlocker(design, [part]);
}
