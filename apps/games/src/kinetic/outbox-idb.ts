export const DATABASE = 'kinetic-outbox-v1';
export const PENDING = 'pending';
export const REJECTED = 'rejected';
export const IDENTITY = 'identity';

export function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.addEventListener('complete', () => resolve(), { once: true });
    transaction.addEventListener('abort', () => reject(transaction.error ?? new Error('Outbox write aborted')), {
      once: true,
    });
  });
}

export function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result), { once: true });
    request.addEventListener('error', () => reject(request.error), { once: true });
  });
}

export async function openOutboxDatabase(factory: IDBFactory) {
  const request = factory.open(DATABASE, 2);
  request.addEventListener('upgradeneeded', () => {
    const db = request.result;
    if (!db.objectStoreNames.contains(PENDING)) db.createObjectStore(PENDING);
    if (!db.objectStoreNames.contains(REJECTED)) {
      db.createObjectStore(REJECTED).createIndex(IDENTITY, IDENTITY);
    }
  });
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return db;
}
