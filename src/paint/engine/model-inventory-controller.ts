import { readModelInventory } from './model-inventory.js';
import type { ModelCatalogue, ModelStorage, ModelViewPatch } from './model-lifecycle-types.js';

type Ports = Parameters<typeof readModelInventory>[2] & {
  busy(): boolean;
  canPersist(): boolean;
  storage(value: ModelStorage | null): void;
  update(patch: ModelViewPatch): void;
};

export function createModelInventory(catalogue: ModelCatalogue, ports: Ports) {
  let revision = 0;
  let active: AbortController | null = null;
  async function refresh() {
    const id = ++revision;
    active?.abort();
    const controller = new AbortController();
    active = controller;
    const current = () => id === revision && !controller.signal.aborted;
    try {
      const inventory = await readModelInventory(catalogue, controller.signal, ports);
      if (!current()) return;
      const busy = ports.busy();
      ports.storage(inventory.storage);
      ports.update({
        rows: inventory.rows,
        info: inventory.info,
        busy,
        persistDisabled: inventory.persisted || busy || !ports.canPersist(),
        runtimeDisabled: busy || !inventory.runtimeCount,
      });
    } catch (error) {
      if (current())
        ports.update({ info: error instanceof Error ? error.message : 'Could not inspect model storage.' });
    } finally {
      if (active === controller) active = null;
    }
  }
  return { refresh };
}
