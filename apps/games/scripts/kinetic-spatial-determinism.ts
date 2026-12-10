// S3D02 gate: the 20 spatial fixtures must give the recorded hashes in Node, workerd and 3 browser engines.
// `--write` records the Node hashes as the new golden file. Prints the gzip size of the Rapier Worker bundle.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium, firefox, webkit } from 'playwright';
import { loadRapier, SPATIAL_ENGINE } from '../src/shared/spatial/rapier-load.ts';
import { chooseCompatRapier } from '../src/shared/spatial/rapier-compat.ts';
import { determinismReport, DETERMINISM_TICKS } from '../src/shared/spatial/spatial-fixtures.ts';

const root = join(import.meta.dirname, '..');
const goldenFile = join(root, 'src/shared/spatial/spatial-determinism.json');
const out = mkdtempSync(join(tmpdir(), 'kinetic-spatial-'));
// Their own configs, so the app Worker, its Durable Objects and its assets stay out of the bundle.
const configFor = (kind: string) => {
  const file = join(out, kind + '.json');
  const main = join(root, `scripts/kinetic-spatial-determinism-${kind}.ts`);
  writeFileSync(file, JSON.stringify({ name: 'kinetic-spatial-determinism', main, compatibility_date: '2026-10-20' }));
  return ['exec', 'wrangler', '--config', file];
};
const bundleOf = (kind: string) => {
  const dir = join(out, kind);
  execFileSync('pnpm', [...configFor(kind), 'deploy', '--dry-run', '--outdir', dir], {
    cwd: root,
    shell: true,
    stdio: 'inherit',
  });
  return dir;
};
type Report = Record<string, string[]>;

chooseCompatRapier();
await loadRapier();
const node = determinismReport();
if (process.argv.includes('--write'))
  writeFileSync(
    goldenFile,
    JSON.stringify({ engine: SPATIAL_ENGINE, ticks: DETERMINISM_TICKS, hashes: node }, null, 2) + '\n',
  );
const golden: Report = JSON.parse(readFileSync(goldenFile, 'utf8')).hashes;
const results: [string, Report][] = [['node', node]];

const bundle = readFileSync(join(bundleOf('entry'), 'kinetic-spatial-determinism-entry.js'));
const workerFiles = readdirSync(bundleOf('worker')).filter((name) => /\.(js|wasm)$/.test(name));
const workerBytes = workerFiles.map((name) => readFileSync(join(out, 'worker', name)));
const gzip = workerBytes.reduce((sum, bytes) => sum + gzipSync(bytes, { level: 9 }).length, 0);
console.log(`Rapier Worker bundle (${workerFiles.join(', ')}): ${gzip} bytes gzip`);

const server = createServer((req, res) => {
  res.setHeader('content-type', req.url === '/index.js' ? 'text/javascript' : 'text/html');
  res.end(req.url === '/index.js' ? bundle : '<!doctype html><title>spatial</title>');
}).listen(0);
const origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
for (const [name, engine] of [
  ['chromium', chromium],
  ['firefox', firefox],
  ['webkit', webkit],
] as const) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  await page.goto(origin + '/');
  const report = await page.evaluate(async (url) => {
    const module = await import(url);
    return (await module.default.fetch(new Request(url))).json();
  }, origin + '/index.js');
  results.push([name, report]);
  await browser.close();
}
server.close();

const port = 8790 + Math.floor(Math.random() * 100);
const dev = spawn('pnpm', [...configFor('worker'), 'dev', '--port', String(port)], { cwd: root, shell: true });
try {
  for (let attempt = 0; attempt < 120; attempt++) {
    const report = await fetch(`http://127.0.0.1:${port}/`).then(
      (r) => (r.ok ? r.json() : undefined),
      () => undefined,
    );
    if (report) {
      results.push(['workerd', report]);
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
} finally {
  if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(dev.pid), '/t', '/f']);
  else dev.kill();
}

const expected = JSON.stringify(golden);
let failed = results.length !== 5;
for (const [name, report] of results) {
  const same = JSON.stringify(report) === expected;
  failed ||= !same;
  console.log(`${name}: ${same ? 'match' : 'MISMATCH'} (${Object.keys(report).length} fixtures)`);
}
if (failed) process.exit(1);
