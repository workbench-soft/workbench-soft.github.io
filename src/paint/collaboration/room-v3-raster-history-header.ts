import { SharedRoomFailure } from './room-api';
import { correctionFields } from '../engine/color-correction-schema';
import { v2Uuid } from './document-v2-object';
import { maxRasterHistorySteps, type RasterHistory } from './room-v3-raster-history-types';

export const rasterHistoryInteger = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0;
export const emptyRasterHistory = (epoch: number, floor = 0, last: string | null = null): RasterHistory => ({
  version: 1,
  epoch,
  revision: floor,
  floor,
  last,
  chains: [],
});

export function readRasterHistoryHeader(raw: unknown, epoch: number) {
  if (raw === undefined) return emptyRasterHistory(epoch);
  if (
    !correctionFields(raw, ['version', 'epoch', 'revision', 'floor', 'last', 'chains']) ||
    raw.version !== 1 ||
    !rasterHistoryInteger(raw.epoch) ||
    raw.epoch < 1 ||
    !rasterHistoryInteger(raw.revision) ||
    !rasterHistoryInteger(raw.floor) ||
    raw.floor > raw.revision ||
    (raw.last !== null && !v2Uuid(raw.last)) ||
    !Array.isArray(raw.chains) ||
    raw.chains.length > maxRasterHistorySteps
  )
    throw new SharedRoomFailure('storage');
  if (raw.epoch !== epoch) return emptyRasterHistory(epoch);
  return {
    version: 1 as const,
    epoch: raw.epoch,
    revision: raw.revision,
    floor: raw.floor,
    last: raw.last,
    chains: raw.chains as unknown[],
  };
}
