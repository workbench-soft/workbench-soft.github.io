import { createServer } from 'node:http';

export async function startupServer({ assets, engines }) {
  let variant = 'baseline';
  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://127.0.0.1').pathname;
    const asset = path === '/paint/editor-engine.js' ? engines[variant] : assets.get(path);
    if (!asset) return response.writeHead(404).end();
    const compressed = /\bgzip\b/.test(request.headers['accept-encoding'] || '');
    const body = compressed ? asset.gzip : asset.bytes;
    response.writeHead(200, {
      'Content-Type': asset.mime,
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(compressed ? { 'Content-Encoding': 'gzip' } : {}),
    });
    response.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}/paint/`,
    select(next) {
      if (!Object.hasOwn(engines, next)) throw new Error('Unknown startup variant.');
      variant = next;
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
