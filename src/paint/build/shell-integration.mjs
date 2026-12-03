import { rename, rm } from 'node:fs/promises';

export default function paintShell() {
  return {
    name: 'paint-shell',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        // The source public/paint/index.html remains available to the local launcher.
        // Astro skips routes shadowed by public files, so publish the built shell here.
        await rename(new URL('paint/editor-shell/index.html', dir), new URL('paint/index.html', dir));
        await rm(new URL('paint/editor-shell/', dir), { recursive: true, force: true });
      },
    },
  };
}
