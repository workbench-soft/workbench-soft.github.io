import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientEventResponse } from './kinetic-client-events.ts';
import { resetTelemetryForTest } from './kinetic-telemetry.ts';
import { CLIENT_EVENT_PATH } from '../src/shared/kinetic-client-event.ts';

const origin = 'https://games.workbench-soft.com';
const post = (body: string, headers: Record<string, string> = { Origin: origin }) =>
  new Request(origin + CLIENT_EVENT_PATH, { method: 'POST', body, headers });

afterEach(() => {
  vi.restoreAllMocks();
  resetTelemetryForTest();
});

describe('Kinetic client event ingest', () => {
  it('logs an allowlisted browser report and answers 204', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const body = JSON.stringify({ event: 'client_webgl_lost', fields: { renderer: 'lost', message: 'gpu text' } });
    const response = await clientEventResponse(post(body));
    expect(response.status).toBe(204);
    expect(log).toHaveBeenCalledWith(expect.objectContaining({ event: 'client_webgl_lost', renderer: 'lost' }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('gpu text');
  });

  it('refuses other methods, other sites, oversize and malformed reports', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    expect((await clientEventResponse(new Request(origin + CLIENT_EVENT_PATH))).status).toBe(405);
    const valid = JSON.stringify({ event: 'client_error', fields: {} });
    expect((await clientEventResponse(post(valid, { Origin: 'https://evil.example' }))).status).toBe(403);
    expect((await clientEventResponse(post('x'.repeat(2000)))).status).toBe(413);
    expect((await clientEventResponse(post('{"event":"room_start"}'))).status).toBe(400);
    expect(log).not.toHaveBeenCalled();
  });
});
