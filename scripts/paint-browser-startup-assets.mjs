import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const contentTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
function asset(bytes, mime) {
  const gzip = gzipSync(bytes, { level: 9 });
  return { bytes, gzip, mime, sha256: hash(bytes), rawBytes: bytes.length, gzipBytes: gzip.length };
}

async function readAssets(directory, prefix = '/paint') {
  const assets = new Map();
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const url = prefix + '/' + entry.name;
    if (entry.isDirectory()) {
      for (const pair of await readAssets(path, url)) assets.set(...pair);
    } else if (contentTypes[extname(entry.name)]) {
      assets.set(url, asset(await readFile(path), contentTypes[extname(entry.name)]));
    }
  }
  return assets;
}

export async function startupAssets(root, baselinePath, existingSnapshot) {
  const snapshot = existingSnapshot || (await mkdtemp(join(tmpdir(), 'paint-startup-')));
  if (!existingSnapshot) {
    await mkdir(join(snapshot, 'paint'), { recursive: true });
    await cp(join(root, 'public/paint'), join(snapshot, 'paint'), { recursive: true });
    await cp(join(root, 'node_modules/@workbench-soft/drawing-core/index.js'), join(snapshot, 'paint/drawing-core.js'));
    await writeFile(join(snapshot, 'baseline-engine.js'), await readFile(baselinePath));
  }
  const assets = await readAssets(join(snapshot, 'paint'));
  assets.set('/paint/', assets.get('/paint/index.html'));
  const engines = {
    baseline: asset(await readFile(join(snapshot, 'baseline-engine.js')), 'text/javascript'),
    current: assets.get('/paint/editor-engine.js'),
  };
  return { assets, engines, snapshot };
}

export function summarizeStartupAsset({ sha256, rawBytes, gzipBytes }) {
  return { sha256, rawBytes, gzipBytes };
}
