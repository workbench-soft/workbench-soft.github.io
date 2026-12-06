import { execFileSync } from 'node:child_process';
import { startPaintServer } from './paint-browser-server.mjs';

export async function startProjectRasterBenchmarkServer(sourceRef) {
  const running = await startPaintServer();
  if (!sourceRef) return running;
  const [handler] = running.server.listeners('request');
  const files = new Map();
  running.server.removeAllListeners('request');
  running.server.on('request', (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (!/^\/paint\/(?:modules\/[a-z0-9-]+|editor-engine)\.js$/.test(path)) return handler(request, response);
    try {
      if (!files.has(path)) files.set(path, execFileSync('git', ['show', sourceRef + ':public' + path]));
      response.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }).end(files.get(path));
    } catch {
      response.writeHead(500).end('Archived benchmark module unavailable.');
    }
  });
  return running;
}
