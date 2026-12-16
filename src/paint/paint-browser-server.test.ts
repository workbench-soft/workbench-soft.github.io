import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { startPaintServer } from '../../scripts/paint-browser-server.mjs';

it.each(['dist', 'dist-paint'])('serves built Astro styles and scripts from %s', async (name) => {
  const root = await mkdtemp(join(tmpdir(), 'paint-browser-'));
  try {
    const assets = join(root, name, '_astro');
    await mkdir(assets, { recursive: true });
    await writeFile(join(assets, 'editor-shell.Ab12.css'), '.wbs-checkbox{min-height:44px}');
    await writeFile(join(assets, 'editor-shell.Ab12.js'), 'export {};');
    await writeFile(join(assets, 'not-an-asset.html'), '<html></html>');
    vi.stubEnv('PAINT_BROWSER_DIST', '1');
    vi.stubEnv('PAINT_BROWSER_ROOT', join(root, name));
    const { server, url } = await startPaintServer();
    try {
      const styles = await fetch(new URL('/_astro/editor-shell.Ab12.css', url));
      expect(styles.status).toBe(200);
      expect(styles.headers.get('content-type')).toBe('text/css');
      expect(await styles.text()).toBe('.wbs-checkbox{min-height:44px}');
      const script = await fetch(new URL('/_astro/editor-shell.Ab12.js', url));
      expect(script.status).toBe(200);
      expect(script.headers.get('content-type')).toBe('text/javascript');
      expect(await script.text()).toBe('export {};');
      const unsupported = await fetch(new URL('/_astro/not-an-asset.html', url));
      expect(unsupported.status).toBe(404);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  }
});

it('does not expose built Astro styles in standalone mode', async () => {
  vi.stubEnv('PAINT_BROWSER_DIST', '0');
  const { server, url } = await startPaintServer();
  try {
    const response = await fetch(new URL('/_astro/editor-shell.Ab12.css', url));
    expect(response.status).toBe(404);
  } finally {
    vi.unstubAllEnvs();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
