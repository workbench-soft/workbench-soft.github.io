import type { transformGeometry } from './transform-geometry.js';
import type { DirtyRegion } from './dirty-region.js';
import type { AffineMatrix, createRasterTransformCache } from './raster-transform-source.js';

export type TransformPoint = { x: number; y: number };
export type TransformText = TransformPoint & { sx: number; sy: number; matrix?: readonly number[] | null };
export type TransformSnapshot<T extends TransformText = TransformText> = {
  layers: readonly { id: number; text?: T | null }[];
};
type Cache = ReturnType<typeof createRasterTransformCache<HTMLCanvasElement>>;
export type LayerTransformGesture<S extends TransformSnapshot = TransformSnapshot> = Parameters<
  typeof transformGeometry
>[0] & {
  layerId: number;
  blocked?: boolean;
  documentBefore?: S;
  keyboard?: boolean;
  pendingSelection?: boolean;
  sourceCanvas: HTMLCanvasElement;
  sourceBounds?: DirtyRegion;
  rasterSource?: ReturnType<Cache['get']>;
  matrix?: AffineMatrix;
  angle?: number;
  changed?: boolean;
  bounds?: DirtyRegion;
};
export type TransformUpdatePorts<S extends TransformSnapshot<T>, T extends TransformText> = {
  activeId(): number;
  activeCanvas(): HTMLCanvasElement;
  context(): CanvasRenderingContext2D;
  zoom: number;
  width: number;
  height: number;
  snap(bounds: DirtyRegion, bypass: boolean): DirtyRegion;
  guides(): void;
  extract(): { before: S; item: { canvas: HTMLCanvasElement }; bounds: DirtyRegion } | null;
  prepareEdit(): S;
  rasterTransforms: Cache;
  replaceText(text: T): void;
  renderDocument(region: DirtyRegion | null): void;
  refreshFrame(): void;
  say(message: string): void;
};
