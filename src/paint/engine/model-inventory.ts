import type { ModelCatalogue, ModelCache, ModelStorage } from './model-lifecycle-types.js';

type Ports = {
  detect(signal: AbortSignal): Promise<ModelStorage | null>;
  cache(): Promise<ModelCache | null>;
  persisted(): Promise<boolean | undefined>;
};
const sizeLabel = (bytes: number) => (bytes / 1000000).toFixed(1) + ' MB';

export async function readModelInventory(catalogue: ModelCatalogue, signal: AbortSignal, ports: Ports) {
  const storage = await ports.detect(signal);
  signal.throwIfAborted();
  const cache = await ports.cache();
  signal.throwIfAborted();
  const persisted = await ports.persisted().catch(() => false);
  const rows = [];
  let total = 0;
  for (const [id, model] of Object.entries(catalogue.models)) {
    signal.throwIfAborted();
    const stored = await cache?.match(catalogue.modelKey(model));
    const size = Number(storage?.sizes[id] || stored?.headers.get('content-length') || 0);
    total += size;
    rows.push({
      id,
      label: catalogue.labels[id] + ' · ' + (size ? sizeLabel(size) + ' saved' : model.size + ' not downloaded'),
      downloaded: Boolean(size),
    });
  }
  let runtimeSize = 0;
  let runtimeCount = 0;
  for (const file of catalogue.runtimeFiles) {
    signal.throwIfAborted();
    const stored = await cache?.match(catalogue.runtimeKey(file));
    if (stored) {
      runtimeCount++;
      runtimeSize += Number(stored.headers.get('content-length') || 0);
    }
  }
  const location = storage
    ? 'Shared disk: ' + storage.directory
    : persisted
      ? 'Persistent browser storage'
      : 'Browser storage (may be cleared by the browser)';
  const info =
    location +
    ' · models ' +
    sizeLabel(total) +
    ' · runtime ' +
    sizeLabel(runtimeSize) +
    (runtimeCount === catalogue.runtimeFiles.length ? ' ready' : ' not fully downloaded');
  return { storage, rows, info, persisted: Boolean(persisted), runtimeCount };
}
