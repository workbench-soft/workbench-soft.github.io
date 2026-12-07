import type { DocumentV2Patch } from './document-v2-types';

export type RasterHistoryPatch = DocumentV2Patch['patch'];
export type RasterHistoryStep = {
  id: string;
  revision: number;
  before: RasterHistoryPatch;
  undoneAt?: number;
};
export type RasterHistoryChain = {
  layerId: string;
  head: string;
  cursor: number;
  steps: RasterHistoryStep[];
};
export type RasterHistory = {
  version: 1;
  epoch: number;
  revision: number;
  floor: number;
  last: string | null;
  chains: RasterHistoryChain[];
};
export const maxRasterHistorySteps = 32;
export const maxRasterHistoryBytes = 8_000_000;
export const rasterHistoryBytes = (patch: RasterHistoryPatch) =>
  patch.runs.reduce((total, run) => total + run.rgba.byteLength + 24, 32);
