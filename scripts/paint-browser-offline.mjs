import assert from 'node:assert/strict';
import { createServer } from 'node:http';

// Browser-wide proxy isolates every test page and worker, while the local
// editor and its local assets remain available on loopback.
export async function startOfflineProxy() {
  const requests = [];
  const server = createServer((request, response) => {
    requests.push(request.url);
    response.writeHead(502, { 'Content-Type': 'text/plain' }).end('External network disabled for Paint test');
  });
  server.on('connect', (request, socket) => {
    requests.push(request.url);
    socket.end('HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\n\r\n');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    proxy: {
      server: 'http://127.0.0.1:' + server.address().port,
      bypass: 'localhost,127.0.0.1,127.0.0.1:*',
    },
    async verify(browser, localUrl) {
      const page = await browser.newPage();
      try {
        const local = await page.goto(localUrl);
        assert.equal(local?.status(), 200, 'loopback must bypass the denying proxy');
        const probe = 'http://paint-offline.invalid/paint-proxy-probe';
        await page.goto(probe).catch(() => {});
        assert.ok(requests.includes(probe), 'external traffic must reach the denying proxy, not the internet');
      } finally {
        await page.close();
      }
      console.log('External browser network blocked; loopback editor remains available');
    },
    close: () => server.close(),
  };
}
