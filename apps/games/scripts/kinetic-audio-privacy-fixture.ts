import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:https';
import { offlineWorker } from './kinetic-offline-worker.ts';

const page = (nested: boolean, analytics: boolean) => `<!doctype html><html><head>
<meta name="kinetic-offline-build" content="privacy-fixture">
${analytics ? '<link rel="preload" as="script" href="/cdn-cgi/rum?parser"><script src="/cdn-cgi/rum?script"></script>' : ''}
</head><body><p>Unchanged local fixture response</p>
${analytics && !nested ? '<iframe src="/games/privacy-frame/"></iframe>' : ''}
<button id="popup" onclick="window.open('/games/privacy-popup/')">Open fixture tab</button>
<script>
Promise.allSettled([
  fetch('/games/privacy-data').then(r=>r.text()).then(text=>document.body.dataset.app=text),
  fetch('/api/kinetic/campaign-hint?mission=1').then(r=>r.text()).then(text=>document.body.dataset.hint=text)
]).then(()=>document.body.dataset.ready='true');
${analytics ? "navigator.sendBeacon('/cdn-cgi/rum?beacon', 'local fixture only');" : ''}
</script></body></html>`;

export async function audioPrivacyFixture(certificate: string, key: string) {
  const requests: string[] = [];
  const server = createServer({ cert: await readFile(certificate), key: await readFile(key) }, (request, response) => {
    const path = request.url ?? '/';
    requests.push((request.method ?? 'GET') + ' ' + path);
    if (path.startsWith('/cdn-cgi/rum')) {
      response.writeHead(200, { 'content-type': 'application/javascript' });
      response.end('window.localTelemetryFixtureRan = true;');
    } else if (path === '/games/privacy-data' || path.startsWith('/api/kinetic/campaign-hint')) {
      response.end(path.startsWith('/api/') ? 'real hint fixture' : 'real app fixture');
    } else if (path === '/games/kinetic/offline-worker.js') {
      response.writeHead(200, { 'content-type': 'application/javascript', 'cache-control': 'no-cache' });
      response.end(offlineWorker('privacy-fixture', ['/games/kinetic/', '/games/privacy-data']));
    } else {
      const analytics = path !== '/games/kinetic/';
      response.writeHead(200, {
        'content-type': 'text/html',
        ...(analytics ? { link: '</cdn-cgi/rum?header>; rel=preload; as=script' } : {}),
      });
      response.end(page(path.includes('-frame') || path.includes('-popup'), analytics));
    }
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return {
    origin: 'https://127.0.0.1:' + address.port,
    requests,
    telemetry: () => requests.filter((request) => request.includes(' /cdn-cgi/rum')),
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections();
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

export type AudioPrivacyFixture = Awaited<ReturnType<typeof audioPrivacyFixture>>;
