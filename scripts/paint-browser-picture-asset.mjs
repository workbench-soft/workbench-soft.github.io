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

async function download(url, attempts = 3) {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'paint-quality-check/1.0' },
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(url + ' returned HTTP ' + response.status);
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    if (attempts <= 1) throw error;
    await new Promise((resolve) => setTimeout(resolve, 3000));
    return download(url, attempts - 1);
  }
}
