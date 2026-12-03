import assert from 'node:assert/strict';
import { createServer, request as forwardRequest } from 'node:http';

// Browser-wide proxy denies external traffic and permits only the exact
// local editor origin, even when Chromium does not honor its bypass list.
export async function startOfflineProxy(localUrl) {
  const origin = new URL(localUrl).origin;
  const denied = [];
  const server = createServer((request, response) => {
    let url;
    try {
      url = new URL(request.url);
    } catch {
      response.writeHead(400).end();
      return;
    }
    if (url.origin !== origin) {
      denied.push(request.url);
      response.writeHead(502, { 'Content-Type': 'text/plain' }).end('External network disabled for Paint test');
      return;
    }
    const headers = { ...request.headers, host: url.host };
    delete headers['proxy-connection'];
    delete headers['proxy-authorization'];
    const upstream = forwardRequest(url, { method: request.method, headers }, (result) => {
      response.writeHead(result.statusCode, result.headers);
      result.pipe(response);
    });
    upstream.on('error', () => response.destroy());
    request.pipe(upstream);
  });
  server.on('connect', (request, socket) => {
    denied.push(request.url);
    socket.end('HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\n\r\n');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    proxy: {
      server: 'http://127.0.0.1:' + server.address().port,
    },
    async verify(browser) {
      const page = await browser.newPage();
      try {
        const local = await page.goto(localUrl);
        assert.equal(local?.status(), 200, 'local editor must remain reachable');
        const probe = 'http://paint-offline.invalid/paint-proxy-probe';
        await page.goto(probe).catch(() => {});
        assert.ok(denied.includes(probe), 'external traffic must reach the denying proxy, not the internet');
      } finally {
        await page.close();
      }
      console.log('External browser network blocked; local editor remains available');
    },
    close: () => server.close(),
  };
}
