import assert from 'node:assert/strict';

export async function startRepair(page, mode) {
  await page.evaluate((mode) => {
    window.repairProbe.mode = mode;
  }, mode);
  await page.locator('#aiFillSelection').click();
  const dialog = page.locator('#aiDialog');
  await dialog.waitFor();
  await dialog.locator('#aiMode').selectOption('local');
  const start = performance.now();
  await dialog.locator('#aiGenerate').click();
  return { dialog, start };
}

export async function readReleasedWorker(page, index, mode) {
  await page.waitForFunction((index) => window.repairProbe.records[index]?.terminations === 1, index);
  const record = await page.evaluate((index) => window.repairProbe.records[index], index);
  const bytes = record.width * record.height * 4;
  assert.equal(Math.max(record.width, record.height), 1024);
  assert.ok(record.width * record.height >= 1000000 && bytes <= 4194304);
  assert.equal(record.posts, 1);
  assert.deepEqual(record.inputBytes, [bytes, bytes]);
  assert.deepEqual(record.detached, [0, 0]);
  assert.equal(record.replies, mode === 'post' ? 0 : 1);
  if (mode !== 'post') {
    assert.equal(record.resultBytes, bytes);
    assert.equal(record.error, null);
  }
  const deadline = Date.now() + 5000;
  const remaining = () => page.workers().filter((worker) => worker.url().endsWith('/inpaint-worker.js'));
  while (remaining().length && Date.now() < deadline) await page.waitForTimeout(50);
  assert.equal(remaining().length, 0, 'no remaining native repair worker');
  return record;
}
