import { SharedRoomFailure } from './room-api';
import type { createV3SessionRuntime } from './room-v3-session-runtime';
import type { createV3SessionTransport } from './room-v3-session-transport';

export function createV3SessionConnect(options: {
  runtime: ReturnType<typeof createV3SessionRuntime>;
  transport: ReturnType<typeof createV3SessionTransport>;
  beforeConnect: () => Promise<void>;
  reconcile: () => Promise<void>;
}) {
  const { runtime, transport } = options;
  let connecting: Promise<void> | undefined;
  function connect() {
    runtime.assertActive();
    if (connecting) return connecting;
    if (runtime.snapshot().busy) return Promise.reject(new SharedRoomFailure('conflict'));
    runtime.clearError();
    runtime.setPhase('connecting');
    connecting = (async () => {
      await options.beforeConnect();
      await transport.connect();
      await runtime.queue(async () => {
        try {
          await options.reconcile();
        } finally {
          await runtime.flags();
        }
      });
      runtime.assertActive();
      runtime.setPhase('ready');
    })()
      .catch((error) => {
        // A socket disconnect may be the consequence of an already classified
        // generation change. Keep that cause rather than a generic network error.
        const previous = runtime.snapshot().error;
        if (previous === 'generation') throw new SharedRoomFailure('generation');
        runtime.fail(error);
        if (runtime.snapshot().phase === 'connecting') runtime.setPhase('offline');
        throw error;
      })
      .finally(() => {
        connecting = undefined;
      });
    return connecting;
  }
  return { connect, drain: () => connecting };
}
