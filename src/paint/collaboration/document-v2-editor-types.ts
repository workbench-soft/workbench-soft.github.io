import type { DirtyRegion } from '../engine/dirty-region';
import type { LayerColorCorrection } from '../engine/color-correction-layer';
import type { SharedLayer } from './layer-metadata';
import type { LayerObject, OriginalRaster } from './document-v2-types';
import type { DocumentV2Snapshot } from './document-v2-read';
import type { DocumentV2Conditions } from './document-v2-context';
import type { RoomAssetInput } from './room-project-types';

export type DocumentV2ObjectInput = Omit<LayerObject, 'originalRaster'> & {
  originalRaster?: Omit<OriginalRaster, 'asset'> & { pixels: Uint8ClampedArray };
};
export type DocumentV2Edit = {
  orders?: { id: string; order: number }[];
  add?: (Omit<SharedLayer, 'asset'> & {
    pixels: Uint8ClampedArray;
    object: DocumentV2ObjectInput | null;
    /** V3 rooms only. V2 staging refuses it. */
    correction?: LayerColorCorrection;
  })[];
  remove?: string[];
  results?: {
    layerId: string;
    region: DirtyRegion;
    pixels: Uint8ClampedArray;
    mask?: Uint8Array;
    object: DocumentV2ObjectInput | null;
  }[];
};
export type DocumentV2EditKind = 'add' | 'result' | 'delete';
export type DocumentV2Ticket = { readonly id: symbol };
export type DocumentV2EditorCommands = {
  access: (kind: DocumentV2EditKind) => { allowed: boolean; reason: string | null };
  begin: (kind: DocumentV2EditKind) => DocumentV2Ticket;
  commit: (ticket: DocumentV2Ticket, edit: DocumentV2Edit) => Promise<boolean>;
  cancel: (ticket: DocumentV2Ticket) => void;
};
export type DocumentV2Capability = {
  memberId: () => string;
  checkpoint: () => { epoch: number; revision: number } | null;
  trackDraft?: () => () => void;
  ensureAssets: (snapshot: DocumentV2Snapshot, signal?: AbortSignal) => Promise<void>;
  readAsset: (digest: string, signal?: AbortSignal) => Promise<Uint8Array>;
  stageAsset: (input: RoomAssetInput, signal?: AbortSignal) => Promise<string>;
  preserveRejected: (draft: {
    document: Uint8Array;
    update: Uint8Array;
    conditions: DocumentV2Conditions;
  }) => Promise<void>;
};
