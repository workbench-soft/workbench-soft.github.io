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
  let stopStatus = () => {};
  const role = () => {
    const value = options.role();
    if (!['owner', 'editor', 'viewer'].includes(value))
      throw new Error('Shared project access is no longer available.');
    return value;
  };
  const current = () => ({ ...options.statusSource?.getSnapshot(), role: role() });
  const refresh = () => {
    const next = current();
    status?.update(blocked ? { ...next, error: next.error ?? 'conflict', durable: false } : next);
  };
  return {
    role,
    publish() {
      status = publishEditorStatus(
        options.target,
        { ...options.status, ...current() },
        {
          leave,
          exportProject: () => port.exportProject(),
        },
      );
      try {
        if (options.statusSource)
          stopStatus = options.statusSource.subscribe(() => {
            try {
              refresh();
            } catch {
              status?.update({ error: options.statusSource?.getSnapshot().error ?? 'access', durable: false });
            }
          });
        refresh();
      } catch (error) {
        try {
          stopStatus();
        } finally {
          status.dispose();
        }
        throw error;
      }
    },
    refresh,
    changed() {
      if (options.statusSource) status?.update({ ...current(), durable: false });
      else status?.update({ pendingOperations: ++pendingOperations, durable: false });
    },
    block() {
      blocked = true;
      status?.update({ error: options.statusSource?.getSnapshot().error ?? 'conflict', durable: false });
    },
    dispose() {
      try {
        stopStatus();
      } finally {
        status?.dispose();
      }
    },
  };
}
