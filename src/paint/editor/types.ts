import type { CompositionCorrectionState } from '../engine/color-correction-composition-session.js';
import type { LayerColorCorrection } from '../engine/color-correction-layer.js';
import type { TextMetadata } from '../engine/text-lifecycle.js';
import type { BlendMode } from '../collaboration/layer-metadata';
import type { SourcePoint } from './state-input.js';
export type { EditorGesture } from './gesture-types.js';

export type Point = { x: number; y: number };
export type ClientPoint = { clientX: number; clientY: number };
export type Bounds = Point & { w: number; h: number };
export type Axis = { origin: Point; angle: number | null };
export type Layer = {
  id: number;
  layerKey: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blend: BlendMode;
  canvas: HTMLCanvasElement;
  colorCorrection?: LayerColorCorrection;
  text?: TextMetadata | null;
  objectLayer?: boolean;
  objectOrigin?: string;
  objectSourceKey?: string;
  sharedAsset?: string | null;
  sharedOrder?: number;
};
export type DocumentSnapshot = CompositionCorrectionState & {
  layers: Layer[];
  activeId: number;
};
export type LocalSnapshot = {
  state: DocumentSnapshot;
  tool: string;
  lastNonMoveTool: string;
  zoom: number;
  viewX: number;
  viewY: number;
  fitMode: boolean;
  selected: boolean;
  selectionBounds: Bounds | null;
  selection: ImageData | null;
  sources: Record<string, SourcePoint>;
  sampling: boolean;
  smartSelectionLayer: number | null;
  smartPickedLayer: number | null;
};
