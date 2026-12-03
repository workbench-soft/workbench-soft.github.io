import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

export async function startPaintServer() {
  const routes = {
    '/paint/': ['public/paint/index.html', 'text/html'],
    '/paint/drawing-core.js': ['node_modules/@workbench-soft/drawing-core/index.js', 'text/javascript'],
    '/paint/icon.svg': ['public/paint/icon.svg', 'image/svg+xml'],
    '/paint/smart-selection-worker.js': ['public/paint/smart-selection-worker.js', 'text/javascript'],
  };
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const route =
      routes[path] ??
      (/^\/paint\/styles\/[a-z0-9-]+\.css$/.test(path) ? ['public' + path, 'text/css'] : null) ??
      (/^\/paint\/(?:modules\/|vendor\/idb\/)?[a-z0-9-]+\.js$/.test(path)
        ? ['public' + path, 'text/javascript']
        : null);
    if (!route) {
      res.writeHead(404).end();
      return;
    }
    try {
      const data = await readFile(route[0]);
      res.writeHead(200, { 'Content-Type': route[1] }).end(data);
    } catch {
      res.writeHead(500).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + '/paint/';
  return { server, url };
}
