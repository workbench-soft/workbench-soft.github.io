import type { LayerProperties, SharedLayer } from './layer-metadata';
import type { DirtyRegion } from '../engine/dirty-region';
import type { LayerObject } from './document-v2-types';
import type { CorrectionProjection } from './document-v3-projection';
import type { V3CorrectionInput } from './room-v3-session-types';
import type { DocumentV2EditorCommands } from './document-v2-editor-types';
import type { V3RasterInput } from './room-v3-prepare-raster';

export type SharedRole = 'owner' | 'editor' | 'viewer';
export type SharedCanvasDocument = {
  width: number;
  height: number;
  documentVersion?: 1 | 2;
  epoch?: number;
  layers: readonly (SharedLayer & {
    pixels: Uint8ClampedArray;
    object?: LayerObject | null;
    originalPixels?: Uint8ClampedArray;
  })[];
};
export type SharedProjection = { layerId: string; region: DirtyRegion; pixels: Uint8ClampedArray };
export type SharedLayerCommands = {
  access: () => { allowed: boolean; reason: string | null };
  update: (id: string, changes: Partial<LayerProperties>) => void;
  move: (id: string, targetId: string) => void;
};
export type SharedEditorCommands = {
  access: (tool: string) => { allowed: boolean; reason: string | null };
  canUndo: () => boolean;
  canRedo: () => boolean;
  undo: () => void;
  redo: () => void;
  flush: () => void;
  layers?: SharedLayerCommands;
  document?: DocumentV2EditorCommands;
  correction?: SharedCorrectionCommands;
  raster?: SharedV3RasterCommands;
};
export type SharedV3RasterCommands = {
  capture: (layerId: string) => Omit<V3RasterInput, 'patch'> | null;
  /** `queued` means kept on this device until the room is connected. */
  commit: (input: V3RasterInput) => Promise<boolean | 'queued'>;
};
export type SharedCorrectionCommands = {
  capture: () => Pick<V3CorrectionInput, 'epoch' | 'revision'> | null;
  edit: (input: V3CorrectionInput) => Promise<boolean>;
};
export type SharedEditorV3Lease = {
  replace: (projection: CorrectionProjection, assertCurrent: () => void) => Promise<void>;
  /** Shows the last confirmed document again after a refused edit. */
  restore?: (assertCurrent: () => void) => Promise<void>;
  refresh: () => void;
  detach: () => void;
};
export type SharedEditorLease = {
  apply: (updates: readonly SharedProjection[]) => void;
  refresh: () => void;
  detach: () => void;
  updateLayers?: (layers: readonly SharedLayer[]) => void;
  cancelRestrictedGesture?: (layers: readonly SharedLayer[]) => void;
  replaceDocument?: (document: SharedCanvasDocument) => void;
  cancelGesture?: () => void;
};
export type SharedEditorPort = {
  layerMetadata?: true;
  documentV2?: true;
  rasterV3?: true;
  attachV3?: (
    projection: CorrectionProjection,
    commands: SharedEditorCommands,
    assertCurrent: () => void,
  ) => Promise<SharedEditorV3Lease>;
  busy: () => boolean;
  prepare?: () => Promise<void>;
  exportProject: () => void;
  attach: (document: SharedCanvasDocument, commands: SharedEditorCommands) => SharedEditorLease;
};
