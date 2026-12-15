type Bounds = { x: number; y: number; w: number; h: number };
export type Original = {
  canvas: HTMLCanvasElement;
  bounds: Bounds;
  matrix: [number, number, number, number, number, number];
};
export type Ports = {
  busy(): boolean;
  generation(): unknown;
  createUrl(file: File): string;
  revokeUrl(url: string): void;
  load(url: string): Promise<HTMLImageElement>;
  maxPixels: number;
  maxLayerPixels: number;
  documentSize(): { width: number; height: number; ownerDocument: Document | null };
  makeCanvas(): HTMLCanvasElement;
  keepSource?(): boolean;
  archive?(canvas: HTMLCanvasElement): void;
  currentLayerPixels(): number;
  pixelBounds(canvas: HTMLCanvasElement): Bounds | null;
  addLayer(canvas: HTMLCanvasElement, name: string, original: Original | null): void;
  confirmDiscard(message: string): Promise<boolean>;
  replaceDocument(image: HTMLImageElement, width: number, height: number, name: string): void;
  say(message: string): void;
};
