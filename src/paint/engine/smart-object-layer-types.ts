export type ObjectMetadata = { objectLayer?: boolean; objectSourceKey?: string; objectOrigin?: string };
export type ObjectIdentity = {
  name?: string;
  objectLayer?: unknown;
  objectSourceKey?: unknown;
  objectOrigin?: unknown;
};
export type SourceLayer = ObjectIdentity & { id: number; visible: boolean };
export type ObjectLayer = SourceLayer & { canvas: HTMLCanvasElement; locked: boolean; opacity: number };
export type ObjectBounds = { x: number; y: number; w: number; h: number };
