// Frame-time bench for the Kinetic GPU scene, using the existing catalogue fixture.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { captureEvidence } from './kinetic-render-capture.ts';
import { benchOptions, checkoutRevision } from './kinetic-render-bench-options.ts';

const here = fileURLToPath(new URL('..', import.meta.url));
const { baseline, out, count, frames, repeats, references, deviceHost } = benchOptions();
const source = checkoutRevision(here);
if (deviceHost && source.dirty) throw new Error('Physical device profiles require a clean source checkout');

// Vite already ships with Vitest; reuse it instead of adding a second bundler.
const fromVitest = createRequire(fileURLToPath(import.meta.resolve('vitest')));
type DevServer = {
  listen(): Promise<unknown>;
  close(): Promise<void>;
  httpServer: { address(): string | { port: number } | null } | null;
};
type Vite = { createServer(config: object): Promise<DevServer> };
const { createServer } = (await import(pathToFileURL(fromVitest.resolve('vite')).href)) as Vite;
const allow = [here, ...(baseline ? [resolve(baseline, 'apps/games')] : [])];
const server = await createServer({
  root: here,
  configFile: false,
  logLevel: 'error',
  server: { port: 0, host: deviceHost ?? '127.0.0.1', fs: { allow } },
});
await server.listen();
const address = server.httpServer?.address();
const port = typeof address === 'object' && address ? address.port : 0;

if (deviceHost) {
  console.log(`Open http://${deviceHost}:${port}/scripts/kinetic-render-bench.html on the physical device.`);
  console.log(
    `Source SHA: ${source.sha}. Run the device capture in kinetic-render-quality.md; Ctrl+C closes the listener.`,
  );
} else {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await page.goto(`http://127.0.0.1:${port}/scripts/kinetic-render-bench.html`);
    await page.waitForFunction(() => document.title === 'ready', undefined, { timeout: 60_000 });
    if (references) await captureEvidence(page, references);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const roots: [string, string][] = [['change', '']];
    if (baseline) roots.push(['baseline', '/@fs/' + resolve(baseline, 'apps/games').replaceAll('\\', '/')]);
    const report: Record<string, unknown> = {
      release: process.env.GITHUB_SHA ?? source.sha,
      source,
      baselineSource: baseline ? checkoutRevision(baseline) : null,
      environment: 'headless-chromium-swiftshader',
      browserVersion: browser.version(),
      scene: 'catalogue-order-v1',
      parts: count,
      framesPerSample: frames,
      repetitions: repeats,
      viewport: '390x844 CSS px, DPR 3',
      cpuThrottle: 4,
      renderer: await page.evaluate(() => {
        const gl = document.createElement('canvas').getContext('webgl2');
        const info = gl?.getExtension('WEBGL_debug_renderer_info');
        return info ? gl!.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
      }),
      budgets: { desktopP95Ms: 16.7, mobileP95Ms: 33.3 },
    };
    for (const [label, root] of roots) {
      const results: unknown[] = [];
      for (let repeat = 0; repeat < repeats; repeat++) {
        results.push(
          await page.evaluate(
            ([moduleRoot, parts, frameCount]) =>
              (
                window as unknown as { kineticBench: (r: string, n: number, frames: number) => Promise<unknown> }
              ).kineticBench(moduleRoot as string, parts as number, frameCount as number),
            [root, count, frames] as const,
          ),
        );
      }
      report[label] = results[0];
      if (repeats > 1) report[`${label}AdditionalRepeats`] = results.slice(1);
    }
    const text = JSON.stringify(report, null, 2);
    console.log(text);
    if (out) writeFileSync(out, text + '\n');
  } finally {
    await browser.close();
    await server.close();
  }
}
