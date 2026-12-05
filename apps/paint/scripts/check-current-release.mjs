import { spawnSync } from 'node:child_process';
import { appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const sha = process.env.GITHUB_SHA;
if (!/^[a-f0-9]{40}$/.test(sha ?? '') || !process.env.GITHUB_OUTPUT)
  throw new Error('Checked release identity is missing.');
const cwd = fileURLToPath(new URL('../../../', import.meta.url));
const fetchResult = spawnSync('git', ['fetch', '--no-tags', '--depth=1', 'origin', 'main'], { cwd, encoding: 'utf8' });
if (fetchResult.status !== 0) throw new Error('Could not verify current main before Paint service deployment.');
const paths = [
  'apps/paint',
  'src/paint',
  'src/pages/paint',
  'public/paint',
  'src/lib/paint-*.ts',
  'scripts/paint-*.mjs',
  'scripts/sync-paint-*.mjs',
  'scripts/build-paint-*.mjs',
  'tsconfig.paint-*.json',
  'astro*.config.mjs',
  'package.json',
  'pnpm-lock.yaml',
  'mise.toml',
  'tsconfig.json',
  'vendor/workbench-soft-drawing-core-*.tgz',
  '.github/workflows/paint-service.yml',
];
const diff = spawnSync('git', ['diff', '--quiet', sha, 'FETCH_HEAD', '--', ...paths], { cwd });
if (diff.status === 0) {
  await appendFile(process.env.GITHUB_OUTPUT, 'deploy=true\n');
  console.log('Checked Paint service inputs still match main; unrelated site changes do not suppress this deployment.');
} else if (diff.status === 1) {
  console.log('A newer Paint service change superseded this checked release; its workflow owns deployment.');
} else throw new Error('Could not compare Paint service inputs with current main.');
