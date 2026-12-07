import type { IncomingMessage, ServerResponse } from 'node:http';
import { locales, type Lang } from '../../../src/i18n/locales.ts';
import { page as catalogPage } from '../src/page.ts';
import { apps } from '../src/apps.ts';
import { downloadError } from '../src/download-error.ts';

export function fixtureResponse(request: IncomingMessage, response: ServerResponse) {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const lang = url.searchParams.get('lang') ?? 'en';
  if (request.method !== 'GET' || url.pathname !== '/private/' || !locales.includes(lang as Lang)) {
    response.writeHead(404).end();
    return;
  }
  const failure = url.searchParams.get('failure');
  const html =
    failure === 'missing-asset' || failure === 'unavailable'
      ? downloadError(apps[0], lang as Lang, failure)
      : catalogPage(lang as Lang, 'catalog-audit@example.test');
  // Exercise production markup in isolation. Worker tests verify the real failure's 503 status.
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(html);
}
