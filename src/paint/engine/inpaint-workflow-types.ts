import type { createInpaintRequest, assertInpaintTarget } from './inpaint-transaction.js';
import type { generateInpaintRegion } from './inpaint-generation.js';
import type { InpaintGenerationPorts } from './inpaint-generation-types.js';

export type InpaintOptions = {
  mode: string;
  prompt: string;
  blend: string;
  disabled: boolean;
  geminiAvailable: boolean;
  local: boolean;
};
export type InpaintProjectDocument<L> = {
  activeId: number;
  layers: readonly L[];
  width: number;
  height: number;
};
export type InpaintSnapshot<S> = {
  state: S;
  pixels: ImageData;
  selection: ImageData;
  source: CanvasImageSource;
  mask: CanvasImageSource;
  coverage: Uint8ClampedArray;
};
export type InpaintReview = {
  original: ImageData;
  result: ImageData;
  bounds: { left: number; top: number; width: number; height: number };
  signal: AbortSignal;
  ownerDocument: Document;
};
export type InpaintPorts<L, S extends InpaintProjectDocument<L>> = {
  busy(): boolean;
  ownerDocument: Document;
  hasSelection(): boolean;
  request: Parameters<typeof createInpaintRequest>[0];
  status(message: string): void;
  settle(): void;
  snapshot(): InpaintSnapshot<S>;
  target(): Parameters<typeof assertInpaintTarget<L>>[1];
  context(): CanvasRenderingContext2D;
  generate: typeof generateInpaintRegion;
  generation: Omit<InpaintGenerationPorts, 'current' | 'status'>;
  commit(state: S, pixels: ImageData, bounds: { left: number; top: number }): void;
  review(input: InpaintReview): Promise<boolean>;
  complete(gemini: boolean): void;
};

