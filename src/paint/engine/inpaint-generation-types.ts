export type InpaintGenerationOptions = {
  gemini: boolean;
  texture: boolean;
  prompt: string;
  blend: string;
  signal: AbortSignal;
};

export type InpaintGenerationPorts = {
  fetch: typeof fetch;
  decode(source: string): Promise<HTMLImageElement>;
  makeCanvas(): HTMLCanvasElement;
  current(): boolean;
  status(message: string): void;
  local(
    crop: HTMLCanvasElement,
    mask: HTMLCanvasElement,
    signal: AbortSignal,
    texture: boolean,
    blend: string,
  ): Promise<HTMLCanvasElement>;
  loadSeam(): Promise<InpaintSeam>;
  imageData(pixels: Uint8ClampedArray<ArrayBuffer>, width: number, height: number): ImageData;
};

type InpaintSeam = {
  seamRadius(shortSide: number, blend: string): number;
  matchSeam(
    width: number,
    height: number,
    original: Uint8ClampedArray,
    generated: Uint8ClampedArray,
    coverage: Uint8ClampedArray,
    radius: number,
    soften: boolean,
  ): Uint8ClampedArray<ArrayBuffer>;
};
