// The part of transformers.js 3.8.1 that object recognition uses.
type Disposable = { dispose?: () => void };
export type ModelTensor = Disposable & { data: ArrayLike<number> };
export type ImageInputs = {
  pixel_values: Disposable;
  original_sizes: number[][];
  reshaped_input_sizes: number[][];
};
type Embeddings = Record<string, ModelTensor>;
type SamOutputs = { pred_masks: ModelTensor; iou_scores: ModelTensor };
type SamModel = {
  (inputs: Record<string, ModelTensor>): Promise<SamOutputs>;
  get_image_embeddings(inputs: ImageInputs): Promise<Embeddings>;
};
type SamProcessor = {
  (image: object): Promise<ImageInputs>;
  post_process_masks(masks: ModelTensor, original: number[][], reshaped: number[][]): Promise<ModelTensor[]>;
};
export type RecognitionLibrary = {
  env: { allowLocalModels: boolean; useBrowserCache: boolean };
  SamModel: { from_pretrained(id: string, options: { device: string; dtype: string }): Promise<SamModel> };
  AutoProcessor: { from_pretrained(id: string): Promise<SamProcessor> };
  RawImage: new (data: Uint8Array, width: number, height: number, channels: number) => object;
  Tensor: new (type: string, data: number[] | bigint[], shape: number[]) => ModelTensor;
};
export type RecognitionRuntime = Pick<RecognitionLibrary, 'RawImage' | 'Tensor'> & {
  model: SamModel;
  processor: SamProcessor;
};
export type CachedImage = { key: string; embeddings: Embeddings; original: number[][]; reshaped: number[][] };
export type RecognitionPhase = 'loading' | 'encoding' | 'decoding';
