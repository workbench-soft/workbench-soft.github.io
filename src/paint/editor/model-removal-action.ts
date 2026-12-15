import type { ModelOperations } from '../engine/model-operation.js';
import type { removeModelAssets, removeRuntimeAssets } from '../engine/model-removal.js';

type RemovalModule = typeof import('../engine/model-removal.js');
type Remove = typeof removeModelAssets;
type RemoveRuntime = typeof removeRuntimeAssets;

const loadRemoval = (): Promise<RemovalModule> => import(new URL('./modules/model-removal.js', import.meta.url).href);

function runRemoval<T>(
  operations: ModelOperations,
  cancelled: string,
  load: () => Promise<T>,
  remove: (module: T, task: Parameters<Parameters<ModelOperations['run']>[1]>[0]) => Promise<void>,
) {
  return operations.run({ cancelled }, async (task) => {
    const removal = await load();
    if (task.current()) await remove(removal, task);
  });
}

export function removeModelOnDemand(
  id: Parameters<Remove>[0],
  catalogue: Parameters<Remove>[1],
  operations: ModelOperations,
  ports: Parameters<Remove>[2],
  load: () => Promise<Pick<RemovalModule, 'removeModelAssets'>> = loadRemoval,
) {
  return runRemoval(operations, 'Model removal cancelled.', load, (module, task) =>
    module.removeModelAssets(id, catalogue, ports, task),
  );
}

export function removeRuntimeOnDemand(
  catalogue: Parameters<RemoveRuntime>[0],
  operations: ModelOperations,
  ports: Parameters<RemoveRuntime>[1],
  load: () => Promise<Pick<RemovalModule, 'removeRuntimeAssets'>> = loadRemoval,
) {
  return runRemoval(operations, 'Runtime removal cancelled.', load, (module, task) =>
    module.removeRuntimeAssets(catalogue, ports, task),
  );
}
