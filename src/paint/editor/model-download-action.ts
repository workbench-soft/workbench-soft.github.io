import type { ModelOperations } from '../engine/model-operation.js';
import type { downloadModelAssets } from '../engine/model-download.js';

type Download = typeof downloadModelAssets;
type DownloadModule = Pick<typeof import('../engine/model-download.js'), 'downloadModelAssets'>;

const loadDownload = (): Promise<DownloadModule> =>
  import(new URL('./modules/model-download.js', import.meta.url).href);

export function downloadModelsOnDemand(
  ids: Parameters<Download>[0],
  catalogue: Parameters<Download>[1],
  operations: ModelOperations,
  ports: Parameters<Download>[2],
  load: () => Promise<DownloadModule> = loadDownload,
) {
  return operations.run({ downloading: true, cancelled: 'Download cancelled.' }, async (task) => {
    // Persistence must be requested before the lazy import consumes browser activation.
    void ports.persist?.().catch(() => false);
    const module = await load();
    if (task.current()) await module.downloadModelAssets(ids, catalogue, ports, task);
  });
}
