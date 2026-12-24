import assert from 'node:assert/strict';

export async function durableRecord(page, projectId) {
  return page.evaluate(async (projectId) => {
    const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
    const db = await openRecoveryDatabase();
    const id = projectId ?? sessionStorage.getItem('paint-recent-project') ?? 'not saved yet';
    const encode = async (value) => {
      if (value instanceof Blob) return ['Blob', value.type, [...new Uint8Array(await value.arrayBuffer())]];
      if (value instanceof ArrayBuffer) return ['ArrayBuffer', [...new Uint8Array(value)]];
      if (Array.isArray(value)) return Promise.all(value.map(encode));
      if (value && typeof value === 'object')
        return Object.fromEntries(
          await Promise.all(Object.entries(value).map(async ([key, data]) => [key, await encode(data)])),
        );
      return value;
    };
    try {
      const records = await runRecoveryTransaction(db, 'readonly', (store) =>
        Promise.all([store.get(id), store.get('recent-meta:' + id)]),
      );
      return await encode(records);
    } finally {
      db.close();
    }
  }, projectId);
}

/** Reads the record itself, since the status can still describe the save before this one. */
export async function savedSteps(page, undo, redo) {
  let steps;
  for (let i = 0; i < 80; i++) {
    const [record] = await durableRecord(page);
    steps = [record?.undo.length, record?.redo.length];
    if (steps[0] === undo && steps[1] === redo) return;
    await page.waitForTimeout(250);
  }
  assert.deepEqual(steps, [undo, redo], 'Autosave stores every step');
}

export async function abortNextRecoveryWrite(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, ...args) {
      const request = put.call(this, value, ...args);
      if (this.transaction.db.name === 'workbench-paint-recovery' && this.name === 'drafts' && value.project) {
        IDBObjectStore.prototype.put = put;
        request.addEventListener('success', () => this.transaction.abort(), { once: true });
      }
      return request;
    };
  });
}

export async function rejectNextRecoveryMetadataWrite(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    let projectId;
    let projectCompleted = false;
    IDBObjectStore.prototype.put = function (value, ...args) {
      if (this.transaction.db.name !== 'workbench-paint-recovery' || this.name !== 'drafts')
        return put.call(this, value, ...args);
      if (value.project) {
        projectId = value.id;
        const request = put.call(this, value, ...args);
        request.addEventListener('success', () => (projectCompleted = true), { once: true });
        return request;
      }
      if (projectId && value.id === 'recent-meta:' + projectId) {
        IDBObjectStore.prototype.put = put;
        window.paintMetadataFailureAfterProject = projectCompleted;
        throw new DOMException('Injected metadata quota failure', 'QuotaExceededError');
      }
      return put.call(this, value, ...args);
    };
  });
}
