// Generated from src/paint/engine/model-inventory-controller.ts. Do not edit directly.
import { readModelInventory } from './model-inventory.js';
export function createModelInventory(catalogue, ports) {
  let revision = 0;
  let active = null;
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
