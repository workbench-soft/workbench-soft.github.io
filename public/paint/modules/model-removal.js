// Generated from src/paint/engine/model-removal.ts. Do not edit directly.
export function removeModel(id, catalogue, operations, ports) {
  return operations.run({ cancelled: 'Model removal cancelled.' }, async (task) => {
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
  });
}
export function removeRuntime(catalogue, operations, ports) {
  return operations.run({ cancelled: 'Runtime removal cancelled.' }, async (task) => {
    await ports.refresh();
    if (!task.current()) return;
    const cache = await ports.cache();
    for (const file of catalogue.runtimeFiles) {
      if (!task.current()) return;
      await cache?.delete(catalogue.runtimeKey(file));
    }
    task.update({ downloadStatus: 'Neural runtime removed. Models are retained.' });
  });
}
