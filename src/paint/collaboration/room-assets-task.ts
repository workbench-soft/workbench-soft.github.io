export async function roomAssetTask<T>(
  owner: AbortSignal,
  signal: AbortSignal | undefined,
  run: (signal: AbortSignal) => Promise<T>,
) {
  const task = new AbortController();
  const cancel = () => task.abort();
  owner.addEventListener('abort', cancel, { once: true });
  signal?.addEventListener('abort', cancel, { once: true });
  if (owner.aborted || signal?.aborted) cancel();
  try {
    task.signal.throwIfAborted();
    return await run(task.signal);
  } catch (error) {
    task.signal.throwIfAborted();
    throw error;
  } finally {
    owner.removeEventListener('abort', cancel);
    signal?.removeEventListener('abort', cancel);
  }
}
