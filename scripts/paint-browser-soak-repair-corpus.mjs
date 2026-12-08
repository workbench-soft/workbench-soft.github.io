import assert from 'node:assert/strict';
import { runRepairCorpusCase } from './paint-browser-soak-repair-corpus-case.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';

const cases = [
  { id: 'large-gradient', width: 1024, height: 1024, selected: 300000, mae: 0.5, alpha: 0 },
  { id: 'edge-gradient', width: 640, height: 480, selected: 27149, mae: 3, alpha: 0 },
  { id: 'translucent-disjoint', width: 513, height: 255, selected: 16702, mae: 0.5, alpha: 0.5 },
];

export async function verifyRepairCorpus(browser, url, report, persist) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    report.repairCorpus = { baseline: await sampleSoakMemory(session, browserSession), cases: [] };
    for (const spec of cases) {
      const result = await page.evaluate(runRepairCorpusCase, spec);
      const deadline = Date.now() + 5000;
      const remaining = () => page.workers().filter((worker) => worker.url().endsWith('/inpaint-worker.js'));
      while (remaining().length && Date.now() < deadline) await page.waitForTimeout(50);
      const observation = {
        ...result,
        remainingWorkers: remaining().length,
        memory: await sampleSoakMemory(session, browserSession),
      };
      report.repairCorpus.cases.push(observation);
      console.log(JSON.stringify({ repairCorpus: observation }));
      await persist();
      assert.equal(result.selected, spec.selected);
      assert.equal(result.outside, 0, 'every unselected RGBA byte is unchanged');
      assert.equal(result.outputBytes, spec.width * spec.height * 4);
      assert.deepEqual(result.detached, [0, 0]);
      assert.equal(observation.remainingWorkers, 0);
      assert.ok(result.beforeMae > 100 && result.afterMae <= spec.mae, spec.id + ' selected RGBA MAE');
      assert.ok(result.alphaMae <= spec.alpha, spec.id + ' selected alpha MAE');
    }
  } finally {
    await session.detach();
    await browserSession.detach();
    await context.close();
  }
}
