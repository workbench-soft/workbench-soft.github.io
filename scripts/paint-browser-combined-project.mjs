import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export async function combinedHistoryProject(page) {
  return page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 100;
    c.getContext('2d').fillStyle = '#fff';
    c.getContext('2d').fillRect(0, 0, 100, 100);
    const layer = { visible: true, locked: false, opacity: 1, blend: 'source-over' };
    const base = { ...layer, name: 'Paper', png: c.toDataURL() };
    c.getContext('2d').clearRect(0, 0, 100, 100);
    return {
      format: 'workbench-paint',
      version: 1,
      width: 100,
      height: 100,
      active: 1,
      layers: [base, { ...layer, name: 'Ink', png: c.toDataURL() }],
    };
  });
}

export async function saveCombinedProject(page) {
  const downloading = page.waitForEvent('download');
  await page.locator('#projectSave').click();
  return readFile(await (await downloading).path());
}

export async function openCombinedProject(page, buffer) {
  const before = await page.locator('#status').textContent();
  const input = page.locator('#projectFile');
  await input.evaluate((node) => {
    window.paintCombinedOpenEvents = [];
    for (const name of ['input', 'change']) {
      node.addEventListener(
        name,
        () => window.paintCombinedOpenEvents.push({ event: name, files: node.files.length }),
        { once: true },
      );
    }
  });
  await input.setInputFiles({
    name: 'combined.paint.json',
    mimeType: 'application/json',
    buffer,
  });
  try {
    await page.waitForFunction((previous) => {
      const status = document.getElementById('status').textContent;
      return status !== previous && status !== 'Opening project…';
    }, before);
    assert.equal(await page.locator('#status').textContent(), 'Layered project opened.');
  } catch (error) {
    const diagnostics = await page.evaluate(() => ({
      status: document.querySelector('#status')?.textContent,
      recovery: document.querySelector('#recoveryStatus')?.textContent,
      inputFiles: document.querySelector('#projectFile')?.files.length,
      events: window.paintCombinedOpenEvents,
      layerCount: document.querySelectorAll('#layerList .layer-row').length,
      title: document.title,
      storage: window.paintRecoveryObservations,
    }));
    throw new Error('Project open failed: ' + JSON.stringify(diagnostics), { cause: error });
  }
}
