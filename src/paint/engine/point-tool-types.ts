import type { DirtyRegion } from './dirty-region.js';

export type FillPatch = { bounds: DirtyRegion; pixels: Uint8ClampedArray<ArrayBuffer> };
export type PointToolInput = { tool: string; x: number; y: number; width: number; height: number };
export type FillSettings = {
  tolerance: number;
  contiguous: boolean;
  color: string;
  opacity: number;
  selection: DirtyRegion | null;
};
export type PointToolPorts<L, S> = {
  sample(x: number, y: number): Uint8ClampedArray;
  sampledColor(pixels: Uint8ClampedArray): string | null;
  setColor(color: string): void;
  say(message: string): void;
  canEdit(): boolean;
  pixels(): Uint8ClampedArray;
  settings(): FillSettings;
  selection(bounds: DirtyRegion): Uint8ClampedArray;
  fill(
    pixels: Uint8ClampedArray,
    width: number,
    height: number,
    x: number,
    y: number,
    tolerance: number,
    contiguous: boolean,
    color: string,
    bounds: DirtyRegion | null,
    mask: Uint8ClampedArray | null,
  ): FillPatch | null;
  activeLayer(): L;
  prepare(): S;
  clearText(): void;
  clearStroke(): void;
  draw(patch: FillPatch): void;
  composite(original: L, opacity: number, bounds: DirtyRegion): void;
  originalPixels(original: L, bounds: DirtyRegion): Uint8ClampedArray;
  currentPixels(bounds: DirtyRegion): Uint8ClampedArray;
  restoreLayer(original: L): void;
  renderDocument(bounds: DirtyRegion): void;
  remember(state: S): void;
  renderLayers(): void;
  publish(state: S, bounds: DirtyRegion): void;
};
