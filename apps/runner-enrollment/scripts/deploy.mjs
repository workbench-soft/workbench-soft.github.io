import { spawn } from 'node:child_process';
import { preflight } from './preflight.mjs';
const names = ['GITHUB_APP_ID', 'GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'GITHUB_APP_PRIVATE_KEY'];
const secrets = Object.fromEntries(names.map((name) => [name, process.env[`RUNNER_${name}`] || '']));
const present = Object.values(secrets).filter(Boolean).length;
if (present !== 0 && present !== names.length)
  throw new Error('All four RUNNER_GITHUB_* secrets must be configured together.');
function wrangler(args, input) {
  return new Promise((resolve, reject) => {
    const child = spawn('pnpm', ['exec', 'wrangler', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Wrangler exited with status ${code}.`))));
    child.stdin.end(input);
  });
}
if (present) await preflight(secrets);
await wrangler(['deploy']);
if (present) await wrangler(['secret', 'bulk'], JSON.stringify(secrets));
else console.log('Deployed with enrollment disabled until an owner runs scripts/setup.mjs.');
let health;
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    const response = await fetch('https://runners.workbench-soft.com/health', { signal: AbortSignal.timeout(10000) });
    if (response.ok) {
      const result = await response.json();
      if (typeof result.ready === 'boolean') {
        health = result;
        if (!present || health.ready) break;
      }
    }
  } catch {
    /* A newly created custom domain can need a short propagation interval. */
  }
  await new Promise((resolve) => setTimeout(resolve, 3000));
}
if (!health) throw new Error('The deployed enrollment health endpoint is unavailable.');
if (health.ready === true) console.log('Enrollment is ready for Workbench Soft members.');
else if (present)
  throw new Error('Enrollment is not ready. Check the GitHub App installation and private-only Default group.');
else console.log('Health confirms enrollment is awaiting the one-time owner setup.');
