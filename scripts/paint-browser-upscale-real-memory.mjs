import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sampleProcessMemory, sampleSoakMemory } from './paint-browser-soak-memory.mjs';

export async function measureRealUpscaleMemory(browser, context, page, directory, name, run) {
  const pageSession = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const before = await sampleSoakMemory(pageSession, browserSession);
  const started = performance.now();
  const samples = [];
  let active = true;
  let result;
  const polling = (async () => {
    while (active) {
      const elapsedMs = performance.now() - started;
      try {
        const { pssBytes } = await sampleProcessMemory(browserSession);
        samples.push({ elapsedMs, pssBytes });
      } catch (error) {
        samples.push({ elapsedMs, pssBytes: null, error: String(error) });
      }
      if (active) await new Promise((resolve) => setTimeout(resolve, 500));
    }
  })();
  let memory;
  try {
    result = await run();
  } finally {
    active = false;
    await polling;
    const after = await sampleSoakMemory(pageSession, browserSession).catch(() => null);
    const valid = samples.map((sample) => sample.pssBytes).filter(Number.isFinite);
    memory = {
      before,
      after,
      samples,
      completeSamples: valid.length,
      sampledPeakPssBytes: valid.length ? Math.max(...valid) : null,
    };
    await writeFile(join(directory, name + '-memory.json'), JSON.stringify(memory, null, 2) + '\n');
    console.log(JSON.stringify({ name, memory }));
    await Promise.allSettled([pageSession.detach(), browserSession.detach()]);
  }
  assert.ok(memory.completeSamples > 0, 'Linux runner must provide observed inference process memory');
  return { ...result, memory };
}
