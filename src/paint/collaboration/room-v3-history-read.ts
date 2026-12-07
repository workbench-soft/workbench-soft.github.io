import { correctionFields } from '../engine/color-correction-schema';
import { correctionKeyTarget } from './document-v3-correction-schema';
import { validateSharedCorrectionStack } from './shared-correction-stack';
import { v2Uuid } from './document-v2-object';
import type { DocumentV3Snapshot } from './document-v3-read';
import { SharedRoomFailure } from './room-api';
import {
  maxCorrectionHistoryBytes,
  maxCorrectionHistorySteps,
  sameCorrectionStack,
  type CorrectionHistory,
  type CorrectionHistoryChain,
} from './room-v3-history-types';

const integer = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const empty = (epoch: number): CorrectionHistory => ({ version: 1, epoch, revision: 0, chains: [] });

export function readCorrectionHistory(raw: unknown, base: DocumentV3Snapshot): CorrectionHistory {
  if (raw === undefined) return empty(base.raster.epoch);
  if (
    !correctionFields(raw, ['version', 'epoch', 'revision', 'chains']) ||
    raw.version !== 1 ||
    !integer(raw.epoch) ||
    raw.epoch < 1 ||
    !integer(raw.revision) ||
    !Array.isArray(raw.chains) ||
    raw.chains.length > maxCorrectionHistorySteps ||
    JSON.stringify(raw).length > maxCorrectionHistoryBytes
  )
    throw new SharedRoomFailure('storage');
  if (raw.epoch !== base.raster.epoch) return empty(base.raster.epoch);
  const keys = new Set<string>(),
    ids = new Set<string>();
  const chains: CorrectionHistoryChain[] = [];
  let count = 0;
  for (const value of raw.chains) {
    if (
      !correctionFields(value, ['key', 'head', 'cursor', 'steps']) ||
      typeof value.key !== 'string' ||
      keys.has(value.key) ||
      !v2Uuid(value.head) ||
      !integer(value.cursor) ||
      !Array.isArray(value.steps) ||
      !value.steps.length ||
      value.cursor > value.steps.length ||
      (count += value.steps.length) > maxCorrectionHistorySteps
    )
      throw new SharedRoomFailure('storage');
    keys.add(value.key);
    const target = correctionKeyTarget(value.key);
    const stack = (input: unknown) =>
      input === null ? null : validateSharedCorrectionStack(input, base.raster.header, target.kind);
    const steps: CorrectionHistoryChain['steps'] = [];
    for (const [index, step] of value.steps.entries()) {
      const undone = index >= value.cursor;
      if (
        !correctionFields(
          step,
          undone ? ['id', 'revision', 'before', 'after', 'undoneAt'] : ['id', 'revision', 'before', 'after'],
        ) ||
        !v2Uuid(step.id) ||
        ids.has(step.id) ||
        !integer(step.revision) ||
        step.revision < 1 ||
        step.revision > raw.revision ||
        (index > 0 && step.revision <= steps[index - 1]!.revision)
      )
        throw new SharedRoomFailure('storage');
      const before = stack(step.before),
        after = stack(step.after);
      if (sameCorrectionStack(before, after) || (index > 0 && !sameCorrectionStack(steps[index - 1]!.after, before)))
        throw new SharedRoomFailure('storage');
      if (undone && (!integer(step.undoneAt) || step.undoneAt <= step.revision || step.undoneAt > raw.revision))
        throw new SharedRoomFailure('storage');
      ids.add(step.id);
      steps.push({
        id: step.id,
        revision: step.revision,
        before,
        after,
        ...(undone ? { undoneAt: step.undoneAt as number } : {}),
      });
    }
    chains.push({ key: value.key, head: value.head, cursor: value.cursor, steps });
  }
  return { version: 1, epoch: raw.epoch, revision: raw.revision, chains };
}
