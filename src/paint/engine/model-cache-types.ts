import type { ModelProgress, ModelStorage } from './model-lifecycle-types.js';

export type { ModelProgress };
export type ModelIntegrity = { hash: string; bytes?: number };
export type ModelAsset = ModelIntegrity & { repo: string };
export type RuntimeManifest = Record<string, Required<ModelIntegrity>>;
export type RuntimeLoadOptions = { requireCache?: boolean };
export type ModelDiskStorage = Pick<ModelStorage, 'sizes'> & { version?: number; directory?: string };
export type ModelCache = {
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
  delete(key: string): Promise<unknown>;
};
export type ModelPlatform = {
  fetch(url: string, init?: RequestInit): Promise<Response>;
  location: { hostname: string; origin: string };
  crypto: { subtle: { digest(algorithm: string, bytes: ArrayBuffer): Promise<ArrayBuffer> } };
  caches: { open(name: string): Promise<ModelCache> };
};
export type ModelIO = {
  modelKey(model: Pick<ModelAsset, 'hash'>): string;
  modelUrl(model: Pick<ModelAsset, 'repo'>): string;
  openModelCache(): Promise<ModelCache | null>;
  verifyModel(bytes: ArrayBuffer, hash: string): Promise<boolean>;
  downloadBytes(url: string, signal?: AbortSignal, progress?: ModelProgress, maxBytes?: number): Promise<ArrayBuffer>;
};
export type GetModelBytes = (
  id: string,
  model: ModelAsset,
  disk: ModelDiskStorage | null,
  signal?: AbortSignal,
  progress?: ModelProgress,
) => Promise<ArrayBuffer>;
