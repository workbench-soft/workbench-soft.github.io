import type { ModelOperations } from './model-operation.js';
import type { ModelCatalogue, ModelStoragePorts } from './model-lifecycle-types.js';

type Ports = ModelStoragePorts & { fetch: typeof fetch; headers: Record<string, string> };

type Task = Parameters<Parameters<ModelOperations['run']>[1]>[0];

export async function removeModelAssets(id: string, catalogue: ModelCatalogue, ports: Ports, task: Task) {
  if (!task.current()) return;
  if (!Object.hasOwn(catalogue.models, id)) throw new Error('Unknown upscale model.');
  await ports.refresh();
  if (!task.current()) return;
  if (ports.storage()) {
    const response = await ports.fetch('/paint/models/' + id, {
      method: 'DELETE',
      headers: ports.headers,
      signal: task.signal,
    });
    if (!task.current()) return;
    if (!response.ok) throw new Error('Could not delete the shared model.');
  }
  const cache = await ports.cache();
  if (!task.current()) return;
  await cache?.delete(catalogue.modelKey(catalogue.models[id]));
  task.update({ downloadStatus: catalogue.labels[id] + ' removed from this device.' });
}

export function removeModel(id: string, catalogue: ModelCatalogue, operations: ModelOperations, ports: Ports) {
  return operations.run({ cancelled: 'Model removal cancelled.' }, (task) =>
    removeModelAssets(id, catalogue, ports, task),
  );
}

export async function removeRuntimeAssets(catalogue: ModelCatalogue, ports: ModelStoragePorts, task: Task) {
  if (!task.current()) return;
  await ports.refresh();
  if (!task.current()) return;
  const cache = await ports.cache();
  for (const file of catalogue.runtimeFiles) {
    if (!task.current()) return;
    await cache?.delete(catalogue.runtimeKey(file));
  }
  task.update({ downloadStatus: 'Neural runtime removed. Models are retained.' });
}

export function removeRuntime(catalogue: ModelCatalogue, operations: ModelOperations, ports: ModelStoragePorts) {
  return operations.run({ cancelled: 'Runtime removal cancelled.' }, (task) =>
    removeRuntimeAssets(catalogue, ports, task),
  );
}
