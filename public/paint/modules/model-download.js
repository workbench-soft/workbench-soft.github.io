// Generated from src/paint/engine/model-download.ts. Do not edit directly.
export async function downloadModelAssets(ids, catalogue, ports, task) {
  if (!task.current()) return;
  await ports.refresh();
  if (!task.current()) return;
  const report = (label) => (bytes, total) => {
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
export function downloadModels(ids, catalogue, operations, ports) {
  return operations.run({ downloading: true, cancelled: 'Download cancelled.' }, (task) => {
    void ports.persist?.().catch(() => false);
    return downloadModelAssets(ids, catalogue, ports, task);
  });
}
