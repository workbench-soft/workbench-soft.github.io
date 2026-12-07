import { randomBytes } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

type UpgradeResult = {
  status?: number;
  ray?: string;
  error?: string;
  cloudflareCode?: string;
};

// Only use this on a disposable anonymous smoke room. Never log request
// headers, room identifiers, response bodies or membership credentials.
export function probeRoomUpgrade(endpoint: URL): Promise<UpgradeResult> {
  const url = new URL(endpoint);
  url.protocol = url.protocol === 'wss:' ? 'https:' : 'http:';
  const request = url.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve) => {
    const req = request(url, {
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': randomBytes(16).toString('base64'),
      },
    });
    const timer = setTimeout(() => {
      req.destroy();
      finish({ error: 'upgrade probe timed out' });
    }, 5000);
    function finish(result: UpgradeResult) {
      clearTimeout(timer);
      resolve(result);
    }
    req.on('upgrade', (response, socket) => {
      finish({ status: response.statusCode, ray: String(response.headers['cf-ray'] ?? '') });
      socket.destroy();
    });
    req.on('response', (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk: string) => {
        body = (body + chunk).slice(0, 4096);
      });
      response.on('end', () =>
        finish({
          status: response.statusCode,
          ray: String(response.headers['cf-ray'] ?? ''),
          cloudflareCode: body.match(/error code:\s*(\d{4})\b/i)?.[1],
        }),
      );
      response.on('error', () => finish({ status: response.statusCode, error: 'response interrupted' }));
    });
    req.on('error', (error: NodeJS.ErrnoException) => finish({ error: error.code ?? 'upgrade request failed' }));
    req.end();
  });
}
