// oxlint-disable unicorn/consistent-function-scoping -- each function is sent to the page as text, so its helpers must be inside.
/* These functions run in the page. A copy of the person's Kinetic data waits in its own database during the test. */

/** Copy every Kinetic database and the local settings. An older copy is kept, because it is the original. */
export async function saveUserData() {
  const done = <T>(request: IDBRequest<T>) =>
    new Promise<T>((resolve, reject) => {
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () => reject(request.error));
    });
  const known = await indexedDB.databases();
  if (known.some(({ name }) => name === 'phone-test-copy')) return 'kept the older copy';
  const copy: { db: string; store: string; keys: IDBValidKey[]; values: unknown[] }[] = [];
  for (const { name } of known) {
    if (!name?.startsWith('kinetic')) continue;
    const db = await done(indexedDB.open(name));
    for (const store of db.objectStoreNames) {
      const source = db.transaction(store).objectStore(store);
      const [keys, values] = await Promise.all([done(source.getAllKeys()), done(source.getAll())]);
      copy.push({ db: name, store, keys, values });
    }
    db.close();
  }
  const opening = indexedDB.open('phone-test-copy', 1);
  opening.addEventListener('upgradeneeded', () => opening.result.createObjectStore('copy'));
  const target = await done(opening);
  const writing = target.transaction('copy', 'readwrite');
  writing.objectStore('copy').put({ copy, settings: { ...localStorage } }, 'all');
  await new Promise((resolve, reject) => {
    writing.addEventListener('complete', resolve);
    writing.addEventListener('abort', () => reject(writing.error));
  });
  target.close();
  return copy.map(({ store, keys }) => `${store}: ${keys.length}`).join(', ');
}

/** Put the copy back, then delete it. Databases that the test created end up empty. */
export async function restoreUserData() {
  const done = <T>(request: IDBRequest<T>) =>
    new Promise<T>((resolve, reject) => {
      request.addEventListener('success', () => resolve(request.result));
      request.addEventListener('error', () => reject(request.error));
    });
  const source = await done(indexedDB.open('phone-test-copy'));
  const { copy, settings } = await done(source.transaction('copy').objectStore('copy').get('all'));
  source.close();
  const counts: string[] = [];
  for (const { name } of await indexedDB.databases()) {
    if (!name?.startsWith('kinetic')) continue;
    const db = await done(indexedDB.open(name));
    const stores = [...db.objectStoreNames];
    if (stores.length) {
      const writing = db.transaction(stores, 'readwrite');
      for (const store of stores) {
        const target = writing.objectStore(store);
        target.clear();
        const saved = copy.find((entry: { db: string; store: string }) => entry.db === name && entry.store === store);
        saved?.values.forEach((value: unknown, index: number) =>
          target.keyPath === null ? target.put(value, saved.keys[index]) : target.put(value),
        );
        if (saved) counts.push(`${store}: ${saved.keys.length}`);
      }
      await new Promise((resolve, reject) => {
        writing.addEventListener('complete', resolve);
        writing.addEventListener('abort', () => reject(writing.error));
      });
    }
    db.close();
  }
  for (const key of Object.keys(localStorage)) if (key.startsWith('kinetic')) localStorage.removeItem(key);
  // Other apps of the site keep their settings here too, so theirs are left alone.
  for (const [key, value] of Object.entries(settings))
    if (key.startsWith('kinetic')) localStorage.setItem(key, String(value));
  await done(indexedDB.deleteDatabase('phone-test-copy'));
  return counts.join(', ');
}

/** Start as a new player. Only after saveUserData, which keeps the person's own progress. */
export async function clearUserData() {
  for (const { name } of await indexedDB.databases()) {
    if (!name?.startsWith('kinetic')) continue;
    const opening = indexedDB.open(name);
    await new Promise((resolve, reject) => {
      opening.addEventListener('success', resolve);
      opening.addEventListener('error', () => reject(opening.error));
    });
    const db = opening.result;
    const stores = [...db.objectStoreNames];
    if (stores.length) {
      const writing = db.transaction(stores, 'readwrite');
      for (const store of stores) writing.objectStore(store).clear();
      await new Promise((resolve, reject) => {
        writing.addEventListener('complete', resolve);
        writing.addEventListener('abort', () => reject(writing.error));
      });
    }
    db.close();
  }
  for (const key of Object.keys(localStorage)) if (key.startsWith('kinetic')) localStorage.removeItem(key);
}
