import { vi } from 'vitest';
import { createModelOperations } from './engine/model-operation';
import type { ModelCatalogue, ModelDefinition, ModelStorage, ModelProgress } from './engine/model-lifecycle-types';

export const modelCatalogue: ModelCatalogue = {
  models: {
    photo: { repo: 'photo', hash: 'photo-hash', size: '64 MB', tile: 96, pad: 32 },
    video: { repo: 'video', hash: 'video-hash', size: '2.4 MB', tile: 192, pad: 24 },
  },
  labels: { photo: 'Photo', video: 'Video' },
  runtimeFiles: ['runtime.mjs', 'runtime.wasm'],
  modelKey: (model) => '/models/' + model.hash,
  runtimeKey: (file) => '/runtime/' + file,
};

export function modelFixture() {
  let active: AbortController | null = null;
  const cache = {
    match: vi.fn(async (_key: string): Promise<Response | undefined> => undefined),
    delete: vi.fn(async (_key: string) => true),
  };
  const events = {
    current: () => active,
    set: (controller: AbortController | null) => {
      active = controller;
    },
    upscaling: vi.fn(() => false),
    busy: vi.fn(),
    update: vi.fn(),
    options: vi.fn(),
    refresh: vi.fn(async () => {}),
  };
  const operations = createModelOperations(events);
  const ports = {
    refresh: vi.fn(async () => {}),
    storage: vi.fn((): ModelStorage | null => null),
    cache: vi.fn(async () => cache),
    model: vi.fn(
      async (
        _id: string,
        _model: ModelDefinition,
        _storage: ModelStorage | null,
        _signal: AbortSignal,
        _progress: ModelProgress,
      ) => new ArrayBuffer(4),
    ),
    runtime: vi.fn(async (_signal: AbortSignal, _progress: ModelProgress) => ({})),
    feedback: vi.fn((label: string, bytes: number, total: number) => ({
      downloadStatus: label,
      downloadProgress: total ? bytes / total : null,
    })),
    persist: vi.fn(async () => true),
    fetch: vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response()),
    headers: { 'X-Paint-Model-Cache': '1' },
  };
  return { cache, events, operations, ports };
}
