import { SharedRoomFailure } from './room-api';
import { correctionFields } from '../engine/color-correction-schema';
import { v2Uuid } from './document-v2-object';
import { validateDocumentV2Operation } from './document-v2-schema';
import type { DocumentV3Snapshot } from './document-v3-read';
import { sameRasterPatchShape } from './room-v3-raster-history-patch';
import {
  maxRasterHistoryBytes,
  maxRasterHistorySteps,
  rasterHistoryBytes,
  type RasterHistory,
  type RasterHistoryChain,
} from './room-v3-raster-history-types';

const integer = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
export const emptyRasterHistory = (epoch: number, floor = 0, last: string | null = null): RasterHistory => ({
  version: 1,
  epoch,
  revision: floor,
  floor,
  last,
  chains: [],
});

export function readRasterHistory(raw: unknown, basis: DocumentV3Snapshot, memberId: string): RasterHistory {
  if (raw === undefined) return emptyRasterHistory(basis.raster.epoch);
  if (
    !correctionFields(raw, ['version', 'epoch', 'revision', 'floor', 'last', 'chains']) ||
    raw.version !== 1 ||
    !integer(raw.epoch) ||
    raw.epoch < 1 ||
    !integer(raw.revision) ||
    !integer(raw.floor) ||
    raw.floor > raw.revision ||
    (raw.last !== null && !v2Uuid(raw.last)) ||
    !Array.isArray(raw.chains) ||
    raw.chains.length > maxRasterHistorySteps
  )
    throw new SharedRoomFailure('storage');
  if (raw.epoch !== basis.raster.epoch) return emptyRasterHistory(basis.raster.epoch);
  const operations = new Map(basis.raster.operations.map((op) => [op.id, op]));
  const owned = (id: unknown, layerId?: string) => {
    const op = typeof id === 'string' ? operations.get(id) : undefined;
    return op?.kind === 'patch' && op.author === memberId && (!layerId || op.layerId === layerId) ? op : undefined;
  };
  if (raw.last !== null && !owned(raw.last)) throw new SharedRoomFailure('storage');
  const layers = new Set<string>(),
    ids = new Set<string>();
  let bytes = 0,
    count = 0;
  const chains: RasterHistoryChain[] = [];
  for (const chain of raw.chains) {
    if (
      !correctionFields(chain, ['layerId', 'head', 'cursor', 'steps']) ||
      typeof chain.layerId !== 'string' ||
      layers.has(chain.layerId) ||
      !v2Uuid(chain.head) ||
      !owned(chain.head, chain.layerId) ||
      !integer(chain.cursor) ||
      !Array.isArray(chain.steps) ||
      !chain.steps.length ||
      chain.cursor > chain.steps.length ||
      (count += chain.steps.length) > maxRasterHistorySteps
    )
      throw new SharedRoomFailure('storage');
    layers.add(chain.layerId);
    const steps: RasterHistoryChain['steps'] = [];
    for (const [index, step] of chain.steps.entries()) {
      const undone = index >= chain.cursor;
      if (
        !correctionFields(step, undone ? ['id', 'revision', 'before', 'undoneAt'] : ['id', 'revision', 'before']) ||
        !v2Uuid(step.id) ||
        ids.has(step.id) ||
        !integer(step.revision) ||
        step.revision <= raw.floor ||
        step.revision > raw.revision ||
        (index > 0 && step.revision <= steps[index - 1]!.revision) ||
        (undone && (!integer(step.undoneAt) || step.undoneAt <= step.revision || step.undoneAt > raw.revision))
      )
        throw new SharedRoomFailure('storage');
      const original = owned(step.id, chain.layerId);
      if (!original) throw new SharedRoomFailure('storage');
      const inverse = validateDocumentV2Operation({ ...original, patch: step.before }, basis.raster.header, raw.epoch);
      if (inverse.kind !== 'patch' || !sameRasterPatchShape(original.patch, inverse.patch))
        throw new SharedRoomFailure('storage');
      bytes += rasterHistoryBytes(inverse.patch);
      if (bytes > maxRasterHistoryBytes) throw new SharedRoomFailure('storage');
      ids.add(step.id);
      steps.push({
        id: step.id,
        revision: step.revision,
        before: structuredClone(inverse.patch),
        ...(undone ? { undoneAt: step.undoneAt as number } : {}),
      });
    }
    chains.push({ layerId: chain.layerId, head: chain.head, cursor: chain.cursor, steps });
  }
  return { version: 1, epoch: raw.epoch, revision: raw.revision, floor: raw.floor, last: raw.last, chains };
}
