type Transaction<S> = { done: Promise<void>; store: S; abort(): void };
type Mode = 'readonly' | 'readwrite';
type Database<S, M extends Mode> = { transaction(store: 'drafts', mode: M): Transaction<S> };

// A successful request alone is not a durable commit.
export async function runRecoveryTransaction<S, T, M extends Mode = Mode>(
  db: Database<S, NoInfer<M>>,
  mode: M,
  action: (store: S) => T | Promise<T>,
): Promise<T> {
  const tx = db.transaction('drafts', mode);
  const done = tx.done;
  try {
    const [result] = await Promise.all([action(tx.store), done]);
    return result;
  } catch (error) {
    // The transaction may already be inactive.
    try {
      tx.abort();
    } catch {}
    await done.catch(() => {});
    throw error;
  }
}
