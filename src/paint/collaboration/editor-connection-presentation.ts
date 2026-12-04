import type { SharedEditorConnectionOptions } from './editor-connection-types';
import type { SharedEditorPort } from './editor-port';
import { publishEditorStatus } from './editor-status';

export function createSharedEditorPresentation(
  options: SharedEditorConnectionOptions,
  port: SharedEditorPort,
  leave: () => void,
) {
  let status: ReturnType<typeof publishEditorStatus> | undefined;
  let pendingOperations = options.status?.pendingOperations ?? 0;
  let blocked = false;
  const role = () => {
    const value = options.role();
    if (!['owner', 'editor', 'viewer'].includes(value))
      throw new Error('Shared project access is no longer available.');
    return value;
  };
  return {
    role,
    publish() {
      status = publishEditorStatus(
        options.target,
        { ...options.status, role: role() },
        {
          leave,
          exportProject: () => port.exportProject(),
        },
      );
      if (blocked) status.update({ error: 'conflict', durable: false });
    },
    refresh() {
      const currentRole = role();
      status?.update({ role: currentRole });
    },
    changed: () => status?.update({ pendingOperations: ++pendingOperations, durable: false }),
    block() {
      blocked = true;
      status?.update({ error: 'conflict', durable: false });
    },
    dispose: () => status?.dispose(),
  };
}
