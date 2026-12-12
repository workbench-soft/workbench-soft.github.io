export async function readDeletionRecords(page) {
  return page.evaluate(async () => {
    const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    try {
      return await runRecoveryTransaction(db, 'readonly', async (store) => {
        const keys = ['delete-target', 'recent-meta:delete-target', 'delete-other', 'recent-meta:delete-other'];
        return Promise.all(keys.map(async (key) => (await store.get(key)) ?? null));
      });
    } finally {
      db.close();
    }
  });
}

export async function seedDeletionRecords(page, project) {
  await page.evaluate(async (project) => {
    const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
      await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    try {
      const draft = { updated: 1, project, baseline: project, undo: [project], redo: [project] };
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        Promise.all([
          writeRecoveryProject(store, { ...draft, id: 'delete-target', name: 'Removal target' }),
          writeRecoveryProject(store, { ...draft, id: 'delete-other', name: 'Untouched artwork' }),
        ]),
      );
    } finally {
      db.close();
    }
  }, project);
}

export async function abortNextRecentDeletion(page) {
  await page.evaluate(() => {
    const remove = IDBObjectStore.prototype.delete;
    IDBObjectStore.prototype.delete = function (key) {
      const request = remove.call(this, key);
      if (
        this.transaction.db.name === 'workbench-paint-recovery' &&
        this.name === 'drafts' &&
        key === 'recent-meta:delete-target'
      ) {
        IDBObjectStore.prototype.delete = remove;
        request.addEventListener('success', () => this.transaction.abort(), { once: true });
      }
      return request;
    };
  });
}

export async function rejectNextRecentCompanionDelete(page) {
  await page.evaluate(() => {
    const remove = IDBObjectStore.prototype.delete;
    let completed = false;
    IDBObjectStore.prototype.delete = function (key) {
      if (this.transaction.db.name === 'workbench-paint-recovery' && this.name === 'drafts') {
        if (key === 'recent-meta:delete-target') {
          IDBObjectStore.prototype.delete = remove;
          window.paintRecentCompanionFailedAfterDelete = completed;
          throw new DOMException('Injected metadata delete failure', 'InvalidStateError');
        }
        if (key === 'delete-target') {
          const request = remove.call(this, key);
          request.addEventListener('success', () => (completed = true), { once: true });
          return request;
        }
      }
      return remove.call(this, key);
    };
  });
}
