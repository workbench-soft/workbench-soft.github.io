// Generated from src/paint/engine/recovery-transaction.ts. Do not edit directly.
export async function runRecoveryTransaction(db, mode, action) {
  const tx = db.transaction('drafts', mode);
  const done = tx.done;
  try {
    const [result] = await Promise.all([action(tx.store), done]);
    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {}
    await done.catch(() => {});
    throw error;
  }
}
