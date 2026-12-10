import { sameSite } from './origin.ts';
import { emitTelemetry } from './kinetic-telemetry.ts';
import { CLIENT_EVENT_MAX_BYTES, parseClientReport } from '../src/shared/kinetic-client-event.ts';

const reply = (status: number, headers: Record<string, string> = {}) =>
  new Response(null, {
    status,
    headers: { 'cache-control': 'no-store', ...headers },
  });

// Logs a browser error, WebGL loss or reconnect as a KINETIC_EVENT. It touches
// no Durable Object, so it costs no storage writes.
export async function clientEventResponse(request: Request): Promise<Response> {
  if (request.method !== 'POST') return reply(405, { allow: 'POST' });
  if (!sameSite(request, new URL(request.url))) return reply(403);
  if (Number(request.headers.get('content-length') ?? 0) > CLIENT_EVENT_MAX_BYTES) return reply(413);
  const text = await request.text();
  if (text.length > CLIENT_EVENT_MAX_BYTES) return reply(413);
  const report = parseClientReport(text);
  if (!report) return reply(400);
  emitTelemetry(report.event, report.fields);
  return reply(204);
}
