import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const script = fileURLToPath(new URL('../scripts/room-backup.mjs', import.meta.url));
const run = promisify(execFile);

/** Runs the real command against the local Worker over HTTP. `after` gets the cleanup. */
export async function backupCommand(after, service) {
  const directory = await mkdtemp(join(tmpdir(), 'paint-backup-test-'));
  after(() => rm(directory, { recursive: true, force: true }));
  const { origin } = await service.runtime.ready;
  const command = (name, options, token = '') => {
    const target = name === 'verify' ? {} : { service: origin, editor: service.origin };
    const list = Object.entries({ ...target, ...options }).flatMap(([key, value]) => ['--' + key, value]);
    return run(process.execPath, [script, name, ...list], { env: { ...process.env, PAINT_ROOM_TOKEN: token } });
  };
  const folder = join(directory, 'backup');
  const keyFile = join(directory, 'keys.json');
  return {
    folder,
    keyFile,
    command,
    backup: (room, token) => command('backup', { room, folder }, token),
    verify: () => command('verify', { folder }),
    restore: () => command('restore', { folder, 'key-file': keyFile }),
    keys: async () => JSON.parse(await readFile(keyFile, 'utf8')),
  };
}

export const failure = (promise) =>
  promise.then(
    () => {
      throw new Error('The command must fail.');
    },
    (error) => error.stderr,
  );
