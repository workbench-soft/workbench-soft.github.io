import { createCorrectionLoader } from '../engine/color-correction-loader.js';
import { modelCacheKey } from '../engine/model-config.js';

type Store = ReturnType<typeof import('../engine/model-store.js').createModelStore>;
type EditorStore = Pick<
  Store,
  'modelKey' | 'openModelCache' | 'detectModelStorage' | 'getModelBytes' | 'getRuntimeFiles'
>;

// The cache key is synchronous; all heavyweight storage operations are already asynchronous.
export function createLazyModelStore(origin: string, importer: () => Promise<EditorStore>): EditorStore {
  const loader = createCorrectionLoader(importer);
  return {
    modelKey: (model) => modelCacheKey(origin, model),
    openModelCache: async (...args) => (await loader.load()).openModelCache(...args),
    detectModelStorage: async (...args) => (await loader.load()).detectModelStorage(...args),
    getModelBytes: async (...args) => (await loader.load()).getModelBytes(...args),
    getRuntimeFiles: async (...args) => (await loader.load()).getRuntimeFiles(...args),
  };
}

export function createEditorModelStore(): EditorStore {
  let attempt = 0;
  return createLazyModelStore(location.origin, async () => {
    const url = new URL('./modules/model-store.js', import.meta.url);
    if (attempt++) url.searchParams.set('retry', String(attempt));
    const runtime: typeof import('../engine/model-store.js') = await import(url.href);
    return runtime.createModelStore();
  });
}
