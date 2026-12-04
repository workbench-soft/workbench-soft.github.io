import { createRequire } from 'node:module';
import { startService } from '../apps/paint/test/helpers.mjs';
import { authorizedPage } from './paint-browser-authenticated-ui.mjs';
import { installVersionedWorkers } from './paint-browser-versioned-workers.mjs';

export async function versionedHarness(browser, url) {
  const require = createRequire(import.meta.url),
    astro = createRequire(require.resolve('astro/package.json'));
  const vite = createRequire(astro.resolve('vite/package.json')),
    { build } = vite('esbuild');
  const compiled = await build({
    entryPoints: ['scripts/paint-browser-authenticated-fixture.mjs'],
    bundle: true,
    platform: 'browser',
    format: 'iife',
    jsx: 'automatic',
    write: false,
  });
  const content = compiled.outputFiles[0].text;
  const service = await startService({ origin: new URL(url).origin }),
    serviceOrigin = (await service.runtime.ready).origin;
  const contexts = [],
    errors = [];
  const client = async () => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
      serviceWorkers: 'block',
    });
    contexts.push(context);
    await installVersionedWorkers(context, url);
    await context.route('https://paint-sync.workbench-soft.com/**', (route) => route.abort());
    return authorizedPage(context, url, content, serviceOrigin, errors);
  };
  return {
    service,
    serviceOrigin,
    content,
    contexts,
    errors,
    client,
    async dispose() {
      await Promise.all(contexts.map((context) => context.close()));
      await service.close();
    },
  };
}
