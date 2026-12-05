import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { openBrowser } from './process.mjs';
import { validateApp } from './setup-response.mjs';
const html = (value) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export async function registerApp(options = {}) {
  const state = randomBytes(32).toString('base64url');
  const entry = randomBytes(24).toString('hex');
  const manifest = JSON.parse(await readFile(new URL('../app-manifest.json', import.meta.url), 'utf8'));
  let settle;
  let claimed = false;
  let origin = '';
  const completion = new Promise((resolve, reject) => {
    settle = { resolve, reject };
  });
  const server = createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.setHeader('Referrer-Policy', 'no-referrer');
    response.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; form-action https://github.com; frame-ancestors 'none'; base-uri 'none'",
    );
    if (request.method !== 'GET' || request.headers.host !== new URL(origin).host) {
      response.writeHead(403).end('Invalid setup request.');
      return;
    }
    const url = new URL(request.url, origin);
    if (url.pathname === `/start/${entry}`) {
      response.end(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Workbench runner setup</title>
<h1>Activate member runner enrollment</h1><p>Only create this App if Workbench Soft Runner Enrollment does not already exist in the organization. It needs Members: read and Self-hosted runners: write permissions.</p>
<form method="post" action="https://github.com/organizations/workbench-soft/settings/apps/new?state=${state}">
<input type="hidden" name="manifest" value="${html(JSON.stringify(manifest))}"><button>Create organization GitHub App</button></form>`);
      return;
    }
    const returned = url.searchParams.get('state') || '';
    const code = url.searchParams.get('code') || '';
    if (
      url.pathname !== '/callback' ||
      claimed ||
      !/^[A-Za-z0-9_-]{43}$/.test(returned) ||
      url.searchParams.getAll('state').length !== 1 ||
      url.searchParams.getAll('code').length !== 1 ||
      !timingSafeEqual(Buffer.from(returned), Buffer.from(state)) ||
      !/^[a-zA-Z0-9_-]{1,256}$/.test(code)
    ) {
      response.writeHead(403).end('Invalid or expired setup response. Return to the terminal.');
      return;
    }
    claimed = true;
    response.end(
      '<!doctype html><html lang="en"><title>App created</title><h1>App created</h1><p>Return to your terminal. The wizard will open the installation page next.</p>',
    );
    settle.resolve(code);
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  origin = `http://127.0.0.1:${server.address().port}`;
  manifest.redirect_url = `${origin}/callback`;
  const timer = setTimeout(
    () => settle.reject(new Error('GitHub App creation timed out. Run setup again.')),
    15 * 60000,
  );
  try {
    const url = `${origin}/start/${entry}`;
    console.log(`Opening GitHub App setup. If no browser opens, visit ${url}`);
    if (options.open) await options.open(url);
    else await openBrowser(url).catch(() => undefined);
    const code = await completion;
    const response = await (options.fetch ?? fetch)(`https://api.github.com/app-manifests/${code}/conversions`, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
        'User-Agent': 'workbench-runner-owner-setup',
      },
      signal: AbortSignal.timeout(20000),
      redirect: 'error',
    });
    if (!response.ok)
      throw new Error('GitHub App registration could not be completed. Check organization app settings.');
    return validateApp(await response.json());
  } finally {
    clearTimeout(timer);
    server.close();
  }
}
