import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import { abortNextRecentRefresh } from './paint-browser-recent-refresh-failure.mjs';

async function readDeletionRecords(page) {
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

async function seedDeletionRecords(page, project) {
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

async function abortNextRecentDeletion(page) {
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

export async function verifyRecentDeletionFailure(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    await seedDeletionRecords(page, await projectAdmissionFixture(page));
    const before = await readDeletionRecords(page);
    assert.ok(before.every((record) => record !== null));
    await page.locator('#recentFiles').click();
    const dialog = page.locator('#recoveryPanel');
    const target = dialog.getByRole('button', { name: 'Open Removal target' });
    const remove = dialog.getByRole('button', { name: 'Remove Removal target' });
    await target.waitFor();
    await abortNextRecentDeletion(page);
    page.once('dialog', (prompt) => prompt.accept());
    await remove.click();
    await page.waitForFunction(
      () => document.querySelector('#recentMessage').textContent === 'Could not remove this project. Try again.',
    );
    assert.equal(await target.isVisible(), true);
    assert.deepEqual(await readDeletionRecords(page), before, 'failed deletion preserves both projects and metadata');
    await abortNextRecentRefresh(page);
    page.once('dialog', (prompt) => prompt.accept());
    await remove.click();
    await target.waitFor({ state: 'detached' });
    await dialog.getByText('Recent project removed.', { exact: true }).waitFor();
    assert.deepEqual(await readDeletionRecords(page), [null, null, ...before.slice(2)]);
    assert.equal(await dialog.getByRole('button', { name: 'Open Untouched artwork' }).isVisible(), true);
    for (const expected of ['Could not load recent projects. Try opening Recent again.', '']) {
      await dialog.locator('#recentClose').click();
      await page.locator('#recentFiles').click();
      await page.waitForFunction((text) => document.querySelector('#recentMessage').textContent === text, expected);
      assert.equal(await target.count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log('Paint Recent deletion abort preserves exact recovery records and supports retry');
    console.log('Paint committed Recent deletion survives native refresh abort');
  } finally {
    await page.close();
  }
}
