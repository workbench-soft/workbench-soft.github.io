// Generated from src/paint/engine/model-removal.ts. Do not edit directly.
export async function removeModelAssets(id, catalogue, ports, task) {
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
export function removeModel(id, catalogue, operations, ports) {
  return operations.run({ cancelled: 'Model removal cancelled.' }, (task) =>
    removeModelAssets(id, catalogue, ports, task),
  );
}
export async function removeRuntimeAssets(catalogue, ports, task) {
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
export function removeRuntime(catalogue, operations, ports) {
  return operations.run({ cancelled: 'Runtime removal cancelled.' }, (task) =>
    removeRuntimeAssets(catalogue, ports, task),
  );
}
