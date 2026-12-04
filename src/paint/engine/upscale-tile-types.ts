export type UpscaleTilePrediction = {
  data: Float32Array;
  dims: readonly number[];
  dispose?(): void;
};

export type UpscaleTileInference = (
  input: Float32Array<ArrayBuffer>,
  width: number,
  height: number,
) => Promise<UpscaleTilePrediction>;

export type UpscaleTileGeometry = {
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};
