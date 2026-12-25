import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

/** The tool shares the editor's readers. They are TypeScript, so they are bundled for Node first. */
export async function loadRoomBackup() {
  const directory = await mkdtemp(join(tmpdir(), 'paint-room-backup-'));
  try {
    const outfile = join(directory, 'room-backup.mjs');
    await build({
      entryPoints: [fileURLToPath(new URL('../../../../src/paint/collaboration/room-backup.ts', import.meta.url))],
      outfile,
      // The editor's files sit outside this package, so they find yjs here when the site is not installed.
      nodePaths: [fileURLToPath(new URL('../../node_modules', import.meta.url))],
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: 'node24',
      logLevel: 'error',
    });
    return await import(pathToFileURL(outfile).href);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
