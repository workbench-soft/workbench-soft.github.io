import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CLIENT_SEND_LIMIT,
  clientTelemetrySnapshot,
  installClientTelemetry,
  recordClientError,
  recordClientEvent,
  resetClientTelemetryForTest,
} from './client-telemetry.ts';
import { diagnosticsReport } from './diagnostics-report.ts';
import { errorSignature, parseClientReport } from '../shared/kinetic-client-event.ts';

afterEach(() => resetClientTelemetryForTest());

describe('Kinetic client telemetry', () => {
  it('sends an error code and signature without the message text', () => {
    const send = vi.fn<(body: string) => boolean>(() => true);
    recordClientError(new TypeError('blueprint "secret machine" failed at room abc'), send);
    const body = send.mock.calls[0]![0];
    expect(body).not.toContain('secret');
    expect(parseClientReport(body)).toEqual({
      event: 'client_error',
      fields: expect.objectContaining({
        kind: 'TypeError',
        signature: expect.stringMatching(/^[a-f0-9]{8}$/),
        count: 1,
      }),
    });
  });

  it('sends each signature once and at most five reports per page, while counting all', () => {
    const send = vi.fn<(body: string) => boolean>(() => true);
    recordClientError(new Error('same'), send);
    recordClientError(new Error('same'), send);
    for (let i = 0; i < 10; i++) recordClientError(new Error('other ' + i), send);
    expect(send).toHaveBeenCalledTimes(CLIENT_SEND_LIMIT);
    expect(clientTelemetrySnapshot().counts.client_error).toBe(12);
    expect(clientTelemetrySnapshot().recent).toHaveLength(10);
  });

  it('listens for page errors and rejected promises once', () => {
    const target = { addEventListener: vi.fn<(name: string) => void>() };
    installClientTelemetry(target as unknown as Window);
    installClientTelemetry(target as unknown as Window);
    expect(target.addEventListener.mock.calls.map(([name]) => name)).toEqual(['error', 'unhandledrejection']);
  });

  it('builds a key=value report with counts, commit and no design data', async () => {
    recordClientEvent('client_webgl_lost', { renderer: 'lost' }, () => true);
    recordClientEvent('client_reconnect', { offline: false }, () => true);
    const report = await diagnosticsReport(
      { connected: true, orbit: false, sceneUnavailable: true },
      {
        now: new Date('2026-12-10T00:00:00Z'),
        lang: 'en',
        userAgent: 'test',
        viewport: '800x600@2',
        online: true,
        release: async () => 'abcdef1',
      },
    );
    expect(report).toContain('commit=abcdef1');
    expect(report).toContain('renderer=2d (3d unavailable)');
    expect(report).toContain('errors=0 webgl_lost=1 reconnects=1');
    expect(report.split('\n').every((line) => /^[a-z_-]+=/.test(line))).toBe(true);
  });

  it('rejects unknown events, oversize bodies and keeps only allowlisted fields', () => {
    expect(parseClientReport('{"event":"drop","fields":{}}')).toBeUndefined();
    expect(parseClientReport('x'.repeat(2000))).toBeUndefined();
    expect(parseClientReport('{"event":"client_error","fields":{"kind":"X","message":"hi","nested":{}}}')).toEqual({
      event: 'client_error',
      fields: { kind: 'X' },
    });
    expect(errorSignature('a')).toBe(errorSignature('a'));
  });
});
