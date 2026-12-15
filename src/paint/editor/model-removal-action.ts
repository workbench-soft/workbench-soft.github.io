import type { ModelOperations } from '../engine/model-operation.js';
import type { removeModelAssets, removeRuntimeAssets } from '../engine/model-removal.js';

type Remove = typeof removeModelAssets;

export function removeModelOnDemand(
  id: Parameters<Remove>[0],
  catalogue: Parameters<Remove>[1],
  operations: ModelOperations,
  ports: Parameters<Remove>[2],
  load: () => Promise<{ removeModelAssets: Remove }>,
) {
  return operations.run({ cancelled: 'Model removal cancelled.' }, async (task) => {
    const removal = await load();
    if (task.current()) await removal.removeModelAssets(id, catalogue, ports, task);
  });
}

type RemoveRuntime = typeof removeRuntimeAssets;

export function removeRuntimeOnDemand(
  catalogue: Parameters<RemoveRuntime>[0],
  operations: ModelOperations,
  ports: Parameters<RemoveRuntime>[1],
  load: () => Promise<{ removeRuntimeAssets: RemoveRuntime }>,
) {
  return operations.run({ cancelled: 'Runtime removal cancelled.' }, async (task) => {
    const removal = await load();
    if (task.current()) await removal.removeRuntimeAssets(catalogue, ports, task);
  });
}
