import type { LayerProperties, SharedLayer } from './layer-metadata';
import type { DirtyRegion } from '../engine/dirty-region';

export type SharedRole = 'owner' | 'editor' | 'viewer';
export type SharedCanvasDocument = {
  width: number;
  height: number;
  layers: readonly (SharedLayer & { pixels: Uint8ClampedArray })[];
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
};
export type SharedEditorLease = {
  apply: (updates: readonly SharedProjection[]) => void;
  refresh: () => void;
  detach: () => void;
  updateLayers?: (layers: readonly SharedLayer[]) => void;
  cancelRestrictedGesture?: (layers: readonly SharedLayer[]) => void;
};
export type SharedEditorPort = {
  layerMetadata?: true;
  busy: () => boolean;
  prepare?: () => Promise<void>;
  exportProject: () => void;
  attach: (document: SharedCanvasDocument, commands: SharedEditorCommands) => SharedEditorLease;
};
