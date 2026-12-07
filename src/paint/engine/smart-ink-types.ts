export type InkBounds = { left: number; right: number; top: number; bottom: number };
export type InkRegion = InkBounds & { id: number; area: number; near: number };
export type InkPart = InkRegion & { width: number; height: number };
export type InkBand = InkBounds & { parts: InkRegion[] };
export type InkSample = { ink: readonly number[]; bg: readonly number[]; radius: number };
