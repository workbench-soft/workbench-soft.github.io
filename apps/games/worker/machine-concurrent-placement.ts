import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import { isPart } from '../src/shared/machine.ts';
import { copyPart } from '../src/shared/machine-part-settings.ts';
import { getLevel } from '../src/shared/machine-levels.ts';
import { snapToSocket } from '../src/shared/machine-terrain-placement.ts';
import { planarBlocker } from '../src/shared/machine-planar-placement.ts';
import { spatialGroupClear } from '../src/shared/machine-terrain-spatial.ts';

/** Recheck a rebased placement against bodies accepted since its source revision. */
export function concurrentPlacementBlocked(record: RoomRecord, edit: Command): boolean {
  if (edit.t !== 'put' || !isPart(edit.part)) return false;
  const { design, level } = record;
  const stage = getLevel(level);
  const raw = copyPart(edit.part);
  const part = stage ? snapToSocket(stage, raw, design.parts) : raw;
  if (design.space === 'spatial') return !spatialGroupClear(design.parts, new Map([[part.id, part]]));
  return !!planarBlocker([part], design.parts);
}
