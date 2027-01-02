import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

export async function startPaintServer({ instrumentWorker, observePage, port = 0 } = {}) {
  const built = process.env.PAINT_BROWSER_DIST === '1';
  const root = built ? process.env.PAINT_BROWSER_ROOT || 'dist' : 'public';
  const routes = {
    '/paint/': [root + '/paint/index.html', 'text/html'],
    '/paint/drawing-core.js': [
      built ? root + '/paint/drawing-core.js' : 'node_modules/@workbench-soft/drawing-core/index.js',
      'text/javascript',
    ],
    '/paint/icon.svg': [root + '/paint/icon.svg', 'image/svg+xml'],
    '/paint/smart-selection-worker.js': [root + '/paint/smart-selection-worker.js', 'text/javascript'],
  };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const route =
      routes[path] ??
      (built && /^\/_astro\/[A-Za-z0-9_.-]+\.(?:js|css)$/.test(path)
        ? [root + path, path.endsWith('.css') ? 'text/css' : 'text/javascript']
        : null) ??
      (/^\/paint\/styles\/[a-z0-9-]+\.css$/.test(path) ? [root + path, 'text/css'] : null) ??
      (/^\/paint\/(?:modules\/|vendor\/idb\/)?[a-z0-9-]+\.js$/.test(path) ? [root + path, 'text/javascript'] : null);
    if (!route) {
      res.writeHead(404).end();
      return;
    }
    try {
      let data = await readFile(route[0]);
      if (observePage && path === '/paint/') {
        data = `${data}<script>(${observePage})();</script>`;
      }
      if (instrumentWorker && path === '/paint/smart-selection-worker.js') {
        data = instrumentWorker(data.toString('utf8'));
      }
      res.writeHead(200, { 'Content-Type': route[1] }).end(data);
    } catch {
      res.writeHead(500).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', reject);
      resolve();
    });
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/paint/';
  return { server, url };
}
