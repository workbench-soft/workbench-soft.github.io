import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/** Loads one pinned picture. PAINT_PICTURES keeps the files, so a second run needs no network. */
export async function loadPicture({ url, sha256 }) {
  const folder = process.env.PAINT_PICTURES;
  const file = folder && join(folder, sha256);
  const cached = file && (await readFile(file).catch(() => null));
  const bytes = cached ?? (await download(url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sha256, url + ' SHA-256');
  if (file && !cached) {
    await mkdir(folder, { recursive: true });
    await writeFile(file, bytes);
  }
  return bytes;
}

/** The file host can fail for a while. The waits of 3, 6, 12 and 24 seconds outlast a short outage. */
async function download(url, waits = [3, 6, 12, 24]) {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'paint-quality-check/1.0' },
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(url + ' returned HTTP ' + response.status);
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    const [wait, ...rest] = waits;
    if (!wait) throw error;
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    return download(url, rest);
  }
}
