import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

export function repositoryRevision(ref = 'HEAD') {
  return execFileSync('git', ['rev-parse', '--verify', ref + '^{commit}'], { encoding: 'utf8' }).trim();
}

export async function loadUpscaleBaseline(ref) {
  const revision = repositoryRevision(ref);
  const directory = await mkdtemp(join(tmpdir(), 'paint-upscale-baseline-'));
  const dispose = () => rm(directory, { recursive: true, force: true });
  try {
    for (const name of ['upscale-tiles', 'upscale-plan', 'upscale-alpha']) {
      const source = execFileSync('git', ['show', revision + ':public/paint/modules/' + name + '.js'], {
        encoding: 'utf8',
      })
        .replaceAll('./upscale-plan.js', './upscale-plan.mjs')
        .replaceAll('./upscale-alpha.js', './upscale-alpha.mjs');
      await writeFile(join(directory, name + '.mjs'), source);
    }
    const { upscaleTiles } = await import(pathToFileURL(join(directory, 'upscale-tiles.mjs')).href);
    return { revision, upscaleTiles, dispose };
  } catch (error) {
    await dispose();
    throw error;
  }
}
