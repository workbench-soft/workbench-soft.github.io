import type { SharedLayerCommands, SharedRole } from './editor-port';
import type { createSharedMetadata } from './shared-metadata';
import type { SharedHistory } from './shared-history';
import type { SharedLayer } from './layer-metadata';
import { sharedLayerOrder } from './layer-order';
import { commandRole } from './editor-command-role';

const properties = new Set(['name', 'visible', 'locked', 'opacity', 'blend']);

export function createSharedLayerCommands(ports: {
  metadata: Pick<ReturnType<typeof createSharedMetadata>, 'update' | 'move'>;
  history: Pick<SharedHistory, 'transact'>;
  role: () => SharedRole;
  blocked: () => boolean;
  busy: () => boolean;
  read: () => readonly SharedLayer[];
  changed: () => void;
}): SharedLayerCommands {
  const access = () => {
    const reason = ports.blocked()
      ? 'Shared editing is paused. Export your work or leave and rejoin.'
      : !['owner', 'editor'].includes(commandRole(ports.role))
        ? 'View-only shared project.'
        : ports.busy()
          ? 'Finish the current edit before changing shared layers.'
          : null;
    return { allowed: reason === null, reason };
  };
  const requireAccess = () => {
    const result = access();
    if (!result.allowed) throw new Error(result.reason!);
    return ports.read();
  };
  return {
    access,
    update(id, changes) {
      const layers = requireAccess();
      if (!layers.some((layer) => layer.id === id)) throw new Error('Shared layer does not exist.');
      if (
        !changes ||
        typeof changes !== 'object' ||
        Array.isArray(changes) ||
        Object.keys(changes).some((key) => !properties.has(key))
      )
        throw new TypeError('Unsupported shared layer property.');
      if (ports.metadata.update(id, changes)) ports.changed();
    },
    move(id, targetId) {
      const changes = sharedLayerOrder(requireAccess(), id, targetId);
      if (!changes.length) return;
      ports.history.transact(() => {
        for (const change of changes) ports.metadata.move(change.id, change.order);
      });
      ports.changed();
    },
  };
}
