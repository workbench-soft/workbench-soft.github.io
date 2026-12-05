import type { SharedHeader, SharedLayer } from './layer-metadata';

export type DocumentV2Header = SharedHeader;
export type LayerText = {
  value: string;
  font: string;
  color: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  size: number;
  bold?: boolean;
  italic?: boolean;
  matrix?: [number, number, number, number];
};
export type OriginalRaster = {
  asset: string;
  width: number;
  height: number;
  bounds: { x: number; y: number; w: number; h: number };
  matrix: [number, number, number, number, number, number];
};
export type LayerObject = {
  text?: LayerText | null;
  objectLayer?: boolean;
  objectSourceKey?: string;
  objectOrigin?: string;
  originalRaster?: OriginalRaster;
};
export type DocumentV2Layer = SharedLayer & { deleted: boolean; createdBy: string; object: LayerObject | null };
export type DocumentV2AssetRef = { width: number; height: number; kind: 'rgba' | 'mask' };
type CommonOperation = { id: string; author: string; epoch: number; layerId: string };
export type DocumentV2Patch = CommonOperation & {
  kind: 'patch';
  patch: { pixelCount: number; runs: { start: number; rgba: Uint8Array }[] };
};
export type DocumentV2Result = CommonOperation & {
  kind: 'result';
  asset: string;
  rect: { x: number; y: number; w: number; h: number };
  mask: string | null;
  object: LayerObject | null;
  basedOnRevision: number;
};
export type DocumentV2Operation = DocumentV2Patch | DocumentV2Result;
export type DocumentV2Guard = {
  layerId: string;
  field: 'name' | 'visible' | 'locked' | 'opacity' | 'blend' | 'order' | 'deleted';
  item: { client: number; clock: number };
};
export const documentV2Roots = Object.freeze({
  metadata: 'paint:metadata:v2',
  layers: 'paint:layers:v2',
  raster: 'paint:raster:v2',
});
export const documentV2Limits = Object.freeze({
  layerRecords: 128,
  assets: 512,
  roomAssetBytes: 512_000_000,
  stagedAssetBytes: 128_000_000,
  retainedEpochs: 1,
  retentionMs: 7 * 24 * 60 * 60 * 1000,
  generationReceipts: 32,
});
