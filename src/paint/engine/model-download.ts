import type { ModelOperations } from './model-operation.js';
import type { RuntimeLoadOptions } from './model-cache-types.js';
import type {
  ModelCatalogue,
  ModelDefinition,
  ModelProgress,
  ModelStorage,
  ModelStoragePorts,
  ModelViewPatch,
} from './model-lifecycle-types.js';

type Ports = Pick<ModelStoragePorts, 'refresh' | 'storage'> & {
  persist?: () => Promise<boolean>;
  model(
    id: string,
    model: ModelDefinition,
    storage: ModelStorage | null,
    signal: AbortSignal,
    progress: ModelProgress,
  ): Promise<ArrayBuffer>;
  runtime(signal: AbortSignal, progress: ModelProgress, options?: RuntimeLoadOptions): Promise<unknown>;
  feedback(label: string, bytes: number, total: number): ModelViewPatch;
};

type Task = Parameters<Parameters<ModelOperations['run']>[1]>[0];

export async function downloadModelAssets(ids: readonly string[], catalogue: ModelCatalogue, ports: Ports, task: Task) {
  if (!task.current()) return;
  await ports.refresh();
  if (!task.current()) return;
  const report =
    (label: string): ModelProgress =>
    (bytes, total) => {
      if (task.current()) task.update(ports.feedback(label, bytes, total));
    };
  for (const id of ids) {
    if (!Object.hasOwn(catalogue.models, id)) throw new Error('Unknown upscale model.');
    task.update({ downloadStatus: 'Preparing ' + catalogue.labels[id] + '…', downloadProgress: null });
    await ports.model(id, catalogue.models[id], ports.storage(), task.signal, report(catalogue.labels[id]));
    if (!task.current()) return;
  }
  task.update({ downloadStatus: 'Preparing shared neural runtime…', downloadProgress: null });
  await ports.runtime(task.signal, report('Neural runtime'), { requireCache: true });
  task.update({ downloadStatus: 'Selected models and runtime are saved on this device.' });
}

export function downloadModels(
  ids: readonly string[],
  catalogue: ModelCatalogue,
  operations: ModelOperations,
  ports: Ports,
) {
  return operations.run({ downloading: true, cancelled: 'Download cancelled.' }, (task) => {
    // Call directly from the user action so the persistence request keeps its activation.
    void ports.persist?.().catch(() => false);
    return downloadModelAssets(ids, catalogue, ports, task);
  });
}
