// Frame-time bench for the Kinetic GPU scene: 200 catalogue parts per tier at a phone viewport
// with 4x CPU throttling. Usage: node scripts/kinetic-render-bench.ts [--baseline <checkout>] [--out <file>]
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import type { captureReferenceSheets } from './kinetic-render-reference-page.ts';

const here = fileURLToPath(new URL('..', import.meta.url));
const flag = (name: string) => {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
};
const baseline = flag('--baseline');
const out = flag('--out');
const count = Number(flag('--parts') ?? 200);
const frames = Number(flag('--frames') ?? 120);
const references = flag('--references');
if (!Number.isInteger(count) || count < 1 || count > 240 || !Number.isInteger(frames) || frames < 20 || frames > 120)
  throw new Error('Invalid part or frame count');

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
  server: { port: 0, host: '127.0.0.1', fs: { allow } },
});
await server.listen();
const address = server.httpServer?.address();
const port = typeof address === 'object' && address ? address.port : 0;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(`http://127.0.0.1:${port}/scripts/kinetic-render-bench.html`);
  await page.waitForFunction(() => document.title === 'ready', undefined, { timeout: 60_000 });
  if (references) {
    mkdirSync(references, { recursive: true });
    const sheets = await page.evaluate(() => {
      const capture = (window as Window & { kineticReferences?: typeof captureReferenceSheets }).kineticReferences;
      if (!capture) throw new Error('Kinetic reference capture is unavailable');
      return capture();
    });
    for (const sheet of sheets)
      writeFileSync(resolve(references, sheet.name + '.png'), Buffer.from(sheet.png.split(',')[1]!, 'base64'));
    const referencePixels = sheets.map(({ name, counts }) => ({ name, counts }));
    writeFileSync(resolve(references, 'reference-pixels.json'), JSON.stringify(referencePixels, null, 2) + '\n');
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const roots: [string, string][] = [['change', '']];
  if (baseline) roots.push(['baseline', '/@fs/' + resolve(baseline, 'apps/games').replaceAll('\\', '/')]);
  const report: Record<string, unknown> = {
    release: process.env.GITHUB_SHA ?? null,
    parts: count,
    framesPerSample: frames,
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
    report[label] = await page.evaluate(
      ([moduleRoot, parts, frameCount]) =>
        (window as unknown as { kineticBench: (r: string, n: number, frames: number) => Promise<unknown> }).kineticBench(
          moduleRoot as string,
          parts as number,
          frameCount as number,
        ),
      [root, count, frames] as const,
    );
  }
  const text = JSON.stringify(report, null, 2);
  console.log(text);
  if (out) writeFileSync(out, text + '\n');
} finally {
  await browser.close();
  await server.close();
}
