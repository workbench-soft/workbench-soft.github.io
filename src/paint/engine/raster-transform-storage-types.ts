import type { DirtyRegion } from './dirty-region.js';
import type { AffineMatrix } from './raster-transform-source.js';

export type Dims = { width: number; height: number };
export type Raster = Dims & { toDataURL(type: string): string };
export type Source<C> = { canvas: C; bounds: DirtyRegion; matrix: AffineMatrix };
export type Cache<C> = { record(canvas: C): Source<C> | undefined; restore(canvas: C, source: Source<C>): void };
export type Candidate =
  | {
      bounds?: DirtyRegion;
      width?: number;
      height?: number;
      matrix?: unknown;
      png?: unknown;
    }
  | null
  | undefined;
export type Stored = {
  bounds: DirtyRegion;
  matrix: AffineMatrix;
  width?: number;
  height?: number;
  png: string | Blob;
  pixelId?: number;
  retainedSourcePng?: unknown;
};
export type Restore = {
  cache?: Pick<Cache<HTMLCanvasElement>, 'restore'> | null;
  pixels: Map<number, HTMLCanvasElement>;
  recovery: boolean;
  maxPixels?: number;
  newLayer(name: string, width: number, height: number): { canvas: HTMLCanvasElement };
};
