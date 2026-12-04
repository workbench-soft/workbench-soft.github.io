type Transaction<S> = { done: Promise<void>; store: S; abort(): void };
type Database<S> = { transaction(store: 'drafts', mode: 'readonly' | 'readwrite'): Transaction<S> };

// A successful request alone is not a durable commit.
export async function runRecoveryTransaction<S, T>(
  db: Database<S>,
  mode: 'readonly' | 'readwrite',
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
