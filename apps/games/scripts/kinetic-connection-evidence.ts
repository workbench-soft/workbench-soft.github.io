import type { Page, Request, Response, WebSocket } from 'playwright';

const membership = (request: Request) => new URL(request.url()).pathname.endsWith('/membership');

// Observe the real isolated room without retaining URLs, cookies, bodies or frames.
export async function openConnected(page: Page, url: string) {
  const events: string[] = [];
  const record = (event: string) => {
    if (events.length === 40) events.shift();
    events.push(event);
  };
  const response = (reply: Response) => {
    if (membership(reply.request())) record('membership HTTP ' + reply.status());
    else if (reply.status() >= 400) record(reply.request().resourceType() + ' HTTP ' + reply.status());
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
    console.error(JSON.stringify({ check: 'kinetic-connection', status, events }));
    throw cause;
  } finally {
    page.off('response', response);
    page.off('requestfailed', failed);
    page.off('pageerror', error);
    page.off('websocket', socket);
  }
}
