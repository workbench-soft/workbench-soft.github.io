import { access, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const manifest = 'room.json';

async function requireFree(path) {
  const taken = await access(path).then(
    () => true,
    () => false,
  );
  if (taken) throw new Error(`${path} already exists. Choose another place.`);
}

/** Writes beside the target and renames at the end, so a stopped backup does not look complete. */
export async function writeBackup(folder, collect) {
  const partial = folder + '.partial';
  await requireFree(folder);
  await rm(partial, { recursive: true, force: true });
  await mkdir(join(partial, 'assets'), { recursive: true });
  const backup = await collect((digest, bytes) => writeFile(join(partial, 'assets', digest), bytes));
  await writeFile(join(partial, manifest), JSON.stringify(backup, null, 2) + '\n');
  await rename(partial, folder);
  return backup;
}

export async function openBackup(folder) {
  return {
    backup: JSON.parse(await readFile(join(folder, manifest), 'utf8')),
    async read(digest) {
      if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('The backup names an invalid file.');
      return new Uint8Array(await readFile(join(folder, 'assets', digest)));
    },
  };
}

/** The new owner key and link go to a file that only this person can read, and not to the screen. */
export function writeKeys(path, keys, flag = 'wx') {
  return writeFile(path, JSON.stringify(keys, null, 2) + '\n', { mode: 0o600, flag });
}
