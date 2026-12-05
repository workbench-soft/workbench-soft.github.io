export type ModelDefinition = { repo: string; hash: string; size: string; tile: number; pad: number };
export type ModelStorage = { sizes: Record<string, number>; directory: string };
export type ModelCache = {
  match(key: string): Promise<Response | undefined>;
  delete(key: string): Promise<unknown>;
};
export type ModelCatalogue = {
  models: Record<string, ModelDefinition>;
  labels: Record<string, string>;
  runtimeFiles: readonly string[];
  modelKey(model: ModelDefinition): string;
  runtimeKey(file: string): string;
};
export type ModelViewPatch = {
  rows?: { id: string; label: string; downloaded: boolean }[];
  info?: string;
  busy?: boolean;
  persistDisabled?: boolean;
  runtimeDisabled?: boolean;
  downloading?: boolean;
  downloadProgress?: number | null;
  downloadStatus?: string;
};
export type ModelProgress = (bytes: number, total: number) => void;
export type ModelStoragePorts = {
  refresh(): Promise<void>;
  storage(): ModelStorage | null;
  cache(): Promise<ModelCache | null>;
};
