import { stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
export async function builtAsset(url: URL) {
  const path = resolve(root, '.' + decodeURIComponent(url.pathname));
  if (path !== root.slice(0, -1) && !path.startsWith(root.endsWith(sep) ? root : root + sep)) return false;
  for (const candidate of [path, resolve(path, 'index.html')]) {
    if ((await stat(candidate).catch(() => undefined))?.isFile()) return true;
  }
  return false;
}
