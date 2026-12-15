import { setTimeout as delay } from 'node:timers/promises';
import type { Page, Request, Response, WebSocket } from 'playwright';

const membership = (request: Request) => new URL(request.url()).pathname.endsWith('/membership');

async function membershipFailure(reply: Response) {
  const headers = reply.headers();
  const correlation = headers['cf-ray'];
  const roomFailure = headers['x-kinetic-room-failure'];
  const length = Number(headers['content-length']);
  const bounded = Number.isSafeInteger(length) && length > 0 && length <= 65_536;
  const body = bounded && !headers['content-encoding'] ? await reply.text().catch(() => '') : '';
  // Never retain a response body: report only a recognised provider code and correlation ID.
  const code = /\berror(?:\s+code)?\s*[:#]?\s*(10(?:15|19|27|33)|110[12])\b/i.exec(body.slice(0, 65_536))?.[1];
  return {
    status: reply.status(),
    roomFailure: /^(spending-cap|storage-full|storage-timeout|storage-load|account-load|quota|overloaded|retryable|type-error|reference-error|unexpected)$/.test(roomFailure ?? '')
      ? roomFailure
      : null,
    providerCode: code ?? null,
    ray: correlation && /^[a-f0-9]{16,32}-[A-Z]{3}$/.test(correlation) ? correlation : null,
  };
}

// Observe the real isolated room without retaining URLs, cookies, bodies or frames.
export async function openConnected(page: Page, url: string) {
  const events: string[] = [];
  const record = (event: string) => {
    if (events.length === 40) events.shift();
    events.push(event);
  };
  let firstFailure: ReturnType<typeof membershipFailure> | undefined;
  const response = (reply: Response) => {
    if (membership(reply.request())) {
      record('membership HTTP ' + reply.status());
      if (reply.status() >= 500) firstFailure ??= membershipFailure(reply);
    } else if (reply.status() >= 400) record(reply.request().resourceType() + ' HTTP ' + reply.status());
  };
  const failed = (request: Request) =>
    record((membership(request) ? 'membership' : request.resourceType()) + ' request failed');
  const error = () => record('page exception');
  const socket = (ws: WebSocket) => {
    record('WebSocket opened');
    ws.on('socketerror', () => record('WebSocket error'));
    ws.on('close', () => record('WebSocket closed'));
  };
  page.on('response', response);
  page.on('requestfailed', failed);
  page.on('pageerror', error);
  page.on('websocket', socket);
  try {
    const navigation = await page.goto(url);
    record('document HTTP ' + (navigation?.status() ?? 'unknown'));
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  } catch (cause) {
    const status = await page
      .evaluate(() => document.getElementById('status')?.textContent ?? 'missing')
      .catch(() => 'unavailable');
    const marker = await page.request
      .get(new URL('/games/kinetic/release.json', url).href, {
        timeout: 3000,
        headers: { 'Cache-Control': 'no-cache' },
      })
      .then(async (reply) => (reply.ok() ? ((await reply.json()) as { commit?: unknown }).commit : null))
      .catch(() => null);
    const release = typeof marker === 'string' && /^[a-f0-9]{40}$/.test(marker) ? marker : null;
    const failure = await Promise.race([firstFailure ?? Promise.resolve(null), delay(2000, null, { ref: false })]);
    const safeStatus = /^[A-Za-z ]{1,60}$/.test(status) ? status : 'unavailable';
    console.error(JSON.stringify({ check: 'kinetic-connection', release, status: safeStatus, events, failure }));
    throw cause;
  } finally {
    page.off('response', response);
    page.off('requestfailed', failed);
    page.off('pageerror', error);
    page.off('websocket', socket);
  }
}
