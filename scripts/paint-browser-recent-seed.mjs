// Both functions run in the page.
export async function seedRecentProjects() {
  const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
    await import('/paint/modules/recovery-store.js');
  const db = await openRecoveryDatabase();
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 24;
    // A private WebKit window can't store a Blob. The editor falls back to other data there too.
    const png = canvas.toDataURL('image/png');
    const project = {
      format: 'workbench-paint',
      version: 1,
      width: 32,
      height: 24,
      active: 0,
      layers: [{ name: 'Ink', visible: true, locked: false, opacity: 1, blend: 'source-over', png }],
    };
    await runRecoveryTransaction(db, 'readwrite', (store) =>
      Promise.all([
        writeRecoveryProject(store, { id: 'recent-a', name: 'First artwork', updated: 2, project }),
        writeRecoveryProject(store, { id: 'recent-b', name: 'Second artwork', updated: 1, project }),
      ]),
    );
  } finally {
    db.close();
  }
}

export async function seedManyProjects() {
  const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
    await import('/paint/modules/recovery-store.js');
  const db = await openRecoveryDatabase();
  try {
    await runRecoveryTransaction(db, 'readwrite', (store) =>
      Promise.all(
        Array.from({ length: 45 }, (_, i) =>
          writeRecoveryProject(store, { id: 'test-' + i, name: 'Test ' + i, updated: Date.now() + i }),
        ),
      ),
    );
  } finally {
    db.close();
  }
}
