type Parts = {
  session?: { close: () => Promise<void> };
  presence?: { dispose: () => void };
  lease?: { detach: () => void };
  presentation?: { dispose: () => void };
};

/** Closes each part once, in order, even when an earlier one fails. */
export function createV3EditorLeave(parts: () => Parts, left?: () => void | Promise<void>) {
  let closing: Promise<void> | undefined;
  return {
    closing: () => !!closing,
    leave() {
      return (closing ??= Promise.resolve().then(async () => {
        const { session, presence, lease, presentation } = parts();
        const cleanup = session?.close();
        try {
          try {
            presence?.dispose();
          } finally {
            lease?.detach();
          }
        } finally {
          presentation?.dispose();
          try {
            await cleanup;
          } finally {
            await left?.();
          }
        }
      }));
    },
  };
}
