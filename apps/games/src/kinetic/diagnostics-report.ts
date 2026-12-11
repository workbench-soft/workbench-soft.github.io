import { BASE } from '../shared/paths.ts';
import { clientTelemetrySnapshot } from './client-telemetry.ts';

export type DiagnosticsState = { connected: boolean; orbit: boolean; sceneUnavailable: boolean };
type Environment = {
  now?: Date;
  lang?: string;
  userAgent?: string;
  viewport?: string;
  online?: boolean;
  release?: () => Promise<string | undefined>;
};

// The deployed commit, read the same way the release smoke reads it.
export async function releaseCommit(fetcher: typeof fetch = fetch) {
  try {
    const response = await fetcher(`${BASE}/kinetic/release.json`, { cache: 'no-store' });
    const body = (await response.json()) as { commit?: unknown };
    return typeof body.commit === 'string' && /^[a-f0-9]{7,40}$/.test(body.commit) ? body.commit : undefined;
  } catch {
    return undefined;
  }
}

function browserEnvironment(): Environment {
  const view = globalThis.window;
  return {
    lang: globalThis.document?.documentElement.lang,
    userAgent: globalThis.navigator?.userAgent,
    viewport: view ? `${view.innerWidth}x${view.innerHeight}@${view.devicePixelRatio}` : undefined,
    online: globalThis.navigator?.onLine,
  };
}

// key=value lines only: no blueprint, room id, invite link, name or error text.
export async function diagnosticsReport(state: DiagnosticsState, env: Environment = browserEnvironment()) {
  const { counts, recent } = clientTelemetrySnapshot();
  const commit = await (env.release ?? releaseCommit)();
  const renderer = state.sceneUnavailable ? '2d (3d unavailable)' : state.orbit ? '3d' : '2d';
  const lines = [
    'kinetic-diagnostics=1',
    `time=${(env.now ?? new Date()).toISOString()}`,
    `commit=${commit ?? 'unknown'}`,
    `lang=${env.lang ?? 'unknown'}`,
    `browser=${env.userAgent ?? 'unknown'}`,
    `viewport=${env.viewport ?? 'unknown'}`,
    `online=${env.online ?? 'unknown'}`,
    `room=${state.connected ? 'connected' : 'not connected'}`,
    `renderer=${renderer}`,
    `errors=${counts.client_error} webgl_lost=${counts.client_webgl_lost} reconnects=${counts.client_reconnect}`,
    ...recent.map((entry) => `recent=${entry.at} ${entry.event} ${entry.kind ?? '-'} ${entry.signature ?? '-'}`),
  ];
  return lines.join('\n');
}
