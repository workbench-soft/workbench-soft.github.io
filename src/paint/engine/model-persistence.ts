import type { ModelOperations } from './model-operation.js';

export function persistModels(operations: ModelOperations, persist?: () => Promise<boolean>) {
  return operations.run({ cancelled: 'Storage persistence request cancelled.', resetOptions: false }, async (task) => {
    try {
      const saved = await persist?.();
      task.update({
        downloadStatus: saved
          ? 'Browser granted persistent storage.'
          : 'Browser did not grant persistence. Downloads still use the device cache.',
      });
    } catch {
      task.update({ downloadStatus: 'Persistent storage is unavailable in this browser.' });
    }
  });
}
