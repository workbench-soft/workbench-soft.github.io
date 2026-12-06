import type { Browser } from 'playwright';
import { measurementSources } from './kinetic-audio-measure-source.ts';

const prefix = '/__kinetic_audio_measurements__/';
type MeasurementAsset = { contentType: string; body: string; headers: Record<string, string> };

export function measurementAsset(
  raw: string,
  method: string,
  origin: string,
  sources: ReadonlyMap<string, string>,
): MeasurementAsset | undefined {
  const target = new URL(raw);
  if (method !== 'GET' || target.origin !== origin || target.search || !target.pathname.startsWith(prefix)) return;
  const path = target.pathname.slice(prefix.length);
  if (!path)
    return {
      contentType: 'text/html',
      body: '<!doctype html><title>Kinetic audio measurement fixture</title>',
      headers: { 'Content-Security-Policy': "default-src 'none'; script-src 'self'", 'Cache-Control': 'no-store' },
    };
  const body = sources.get(path);
  if (body !== undefined) return { contentType: 'text/javascript', body, headers: { 'Cache-Control': 'no-store' } };
}

export async function measurementFixture(browser: Browser, origin: string) {
  const snapshot = measurementSources();
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const url = new URL(prefix, origin);
  await context.route('**/*', async (route) => {
    const request = route.request();
    const asset = measurementAsset(request.url(), request.method(), url.origin, snapshot.sources);
    if (asset) await route.fulfill(asset);
    else await route.abort('blockedbyclient');
  });
  try {
    const page = await context.newPage();
    await page.goto(url.href);
    return { context, page, url: url.href, source: snapshot.source };
  } catch (error) {
    await context.close();
    throw error;
  }
}
