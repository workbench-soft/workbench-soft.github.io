import { createRequire } from 'node:module';
import { startService } from '../apps/paint/test/helpers.mjs';
import { authorizedPage } from './paint-browser-authenticated-ui.mjs';

export async function authenticatedHarness(browser, url) {
  const require = createRequire(import.meta.url);
  const astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json'));
  const { build } = vite('esbuild');
  const bundle = await build({
    entryPoints: ['scripts/paint-browser-authenticated-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    write: false,
  });
  const content = bundle.outputFiles[0].text;
  const service = await startService({ origin: new URL(url).origin });
  const serviceOrigin = (await service.runtime.ready).origin;
  const contexts = [],
    errors = [],
    observed = [],
    metrics = { largestCommit: 0 };
  async function client() {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    contexts.push(context);
    await context.route('https://paint-sync.workbench-soft.com/**', (route) => route.abort());
    const page = await authorizedPage(context, url, content, serviceOrigin, errors);
    page.on('websocket', (socket) => {
      socket.on('framereceived', ({ payload }) => {
        try {
          const message = JSON.parse(String(payload));
          if (message.type === 'presence') observed.push(message);
        } catch {
          /* Control frames carry no application presence. */
        }
      });
      socket.on('framesent', ({ payload }) => {
        const raw = String(payload);
        if (raw.includes('"type":"commit"')) metrics.largestCommit = Math.max(metrics.largestCommit, raw.length);
      });
    });
    return page;
  }
  return {
    service,
    serviceOrigin,
    content,
    contexts,
    errors,
    observed,
    metrics,
    client,
    async dispose() {
      await Promise.all(contexts.map((context) => context.close()));
      await service.close();
    },
  };
}
