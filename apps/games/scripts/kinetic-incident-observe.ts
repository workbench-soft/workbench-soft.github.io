import { incidentSummary } from './kinetic-incident-summary.ts';

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
const at = Date.parse(process.env.KINETIC_INCIDENT_AT ?? '');
const rays = (process.env.KINETIC_INCIDENT_RAYS ?? '').split(',').map((ray) => ray.trim().split('-')[0]);
if (!account || !/^[a-f0-9]{32}$/i.test(account) || !token) throw Error('Observability credentials unavailable');
if (!Number.isFinite(at) || rays.length < 1 || rays.length > 2 || rays.some((ray) => !/^[a-f0-9]{16}$/.test(ray)))
  throw Error('A timestamp and one or two synthetic diagnostic Ray IDs are required');

async function query(ray: string) {
  const endpoint =
    'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/observability/telemetry/query';
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      queryId: crypto.randomUUID(),
      dry: true,
      view: 'events',
      limit: 20,
      timeframe: { from: at - 15000, to: at + 15000 },
      parameters: {
        filterCombination: 'and',
        filters: [
          { key: '$metadata.service', operation: 'eq', type: 'string', value: 'workbench-games' },
          { key: '$metadata.rayId', operation: 'starts_with', type: 'string', value: ray },
        ],
      },
    }),
  });
  if (!response.ok) {
    console.error('KINETIC_INCIDENT_QUERY_HTTP', response.status);
    return false;
  }
  const result = (await response.json()) as { success?: boolean; result?: { events?: { events?: unknown[] } } };
  if (!result.success || !Array.isArray(result.result?.events?.events)) return false;
  const summary = incidentSummary(result.result.events.events, ray);
  console.info('KINETIC_INCIDENT_SUMMARY', JSON.stringify({ matchedEvents: summary.length, summary }));
  return summary.length > 0;
}

try {
  const results = await Promise.all(rays.map(query));
  if (!results.every(Boolean)) process.exitCode = 1;
} catch {
  console.error('KINETIC_INCIDENT_QUERY incomplete; no raw observability payload emitted.');
  process.exitCode = 1;
}
