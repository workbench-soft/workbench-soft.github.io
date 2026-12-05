import { mkdir } from 'node:fs/promises';

export async function finishUpscaleResources(page, context, fixture, browserErrors, original) {
  const failures = original === undefined ? [] : [original];
  if (original !== undefined && page && !page.isClosed()) {
    try {
      const status = await page.evaluate(() =>
        ['status', 'upscaleStatus'].map((id) => document.getElementById(id)?.textContent),
      );
      console.error('Upscale resource failure:', status, fixture?.events.slice(-8), browserErrors);
      await mkdir('artifacts/paint-accessibility', { recursive: true });
      await page.screenshot({ path: 'artifacts/paint-accessibility/upscale-resources-failure.png' });
    } catch (error) {
      failures.push(error);
    }
  }
  for (const close of [() => fixture?.release(), () => context.close()]) {
    try {
      await close();
    } catch (error) {
      failures.push(error);
    }
  }
  if (browserErrors.length) failures.push(new Error('Upscale browser errors: ' + browserErrors.join('\n')));
  if (failures.length === 1) throw failures[0];
  if (failures.length)
    throw new AggregateError(failures, 'Upscale resources, evidence or cleanup failed', { cause: original });
}
