import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';

async function waitForLiquifyCheckpoint(page) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    const saved = await page.evaluate(async () => {
      const id = sessionStorage.getItem('paint-recent-project');
      if (!id) return false;
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(id));
        return record?.undo.length === 1 && record.redo.length === 0;
      } finally {
        db.close();
      }
    });
    if (saved) return;
    await page.waitForTimeout(100);
  }
  throw new Error('Liquify Apply did not reach durable recovery.');
}

export async function verifyLiquifyEditorHistory(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const snapshot = () =>
    page
      .locator('#image')
      .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
  const undo = page.locator('#undo');
  const redo = page.locator('#redo');
  try {
    const project = await page.evaluate(() => {
      const width = 96;
      const height = 64;
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d');
      context.fillStyle = '#d64135';
      context.fillRect(0, 0, 48, height);
      context.fillStyle = '#3467c2';
      context.fillRect(48, 0, 48, height);
      const layer = { name: 'Liquify source', visible: true, locked: false, opacity: 1, blend: 'source-over' };
      return {
        format: 'workbench-paint',
        version: 1,
        width,
        height,
        active: 0,
        layers: [{ ...layer, png: canvas.toDataURL() }],
      };
    });
    await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
    const original = await snapshot();
    const preview = await page.evaluate(async () => {
      const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
      const { reason, session } = await getPaintPort(document, 'liquify-session')();
      if (!session) throw new Error('Liquify open failed: ' + reason);
      session.stroke.begin({ x: 40, y: 30 }, { mode: 'push', size: 42, strength: 0.8, feather: 0.5 });
      session.stroke.move({ x: 58, y: 34 });
      session.stroke.finish();
      const { width, height } = session.preview;
      const rgba = [...session.preview.getContext('2d').getImageData(0, 0, width, height).data];
      const image = document.querySelector('#image');
      const beforeApply = [...image.getContext('2d').getImageData(0, 0, width, height).data];
      return { rgba, beforeApply, committed: await session.apply() };
    });
    assert.deepEqual(preview.beforeApply, original);
    assert.notDeepEqual(preview.rgba, original);
    assert.equal(preview.committed, true);
    assert.deepEqual(await snapshot(), preview.rgba);
    await undo.click();
    assert.deepEqual(await snapshot(), original);
    assert.equal(await undo.isDisabled(), true, 'Apply creates exactly one undo entry');
    await redo.click();
    assert.deepEqual(await snapshot(), preview.rgba);
    await waitForLiquifyCheckpoint(page);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status')?.textContent === 'Recent project opened with its edit history.',
    );
    assert.deepEqual(await snapshot(), preview.rgba);
    await undo.click();
    assert.deepEqual(await snapshot(), original);
    assert.equal(await undo.isDisabled(), true);
    await redo.click();
    assert.deepEqual(await snapshot(), preview.rgba);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
