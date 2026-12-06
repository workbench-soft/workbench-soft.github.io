import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { CURATED_SOURCES } from '../src/shared/machine-curated-source.ts';

export const CAMPAIGN_HINT_PATH = '/api/kinetic/campaign-hint';

// This module is Worker-only: reference recipes never enter the browser graph.
const ids = new Map(AUTHORED.map(({ level }, index) => [level, authoredId(index)]));
const finalHints = new Map(
  CURATED_SOURCES.map(({ level, metadata }) => {
    const id = ids.get(level);
    if (id === undefined) throw Error('Curated hint has no authored mission ID');
    return [id, metadata.hints[2]] as const;
  }),
);
const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };

export function campaignHintResponse(request: Request): Response {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Expected GET' }, { status: 405, headers: { ...headers, Allow: 'GET' } });
  }
  const url = new URL(request.url);
  if (url.search.length > 64) return invalidMission();
  const raw = url.searchParams.get('mission');
  if (url.searchParams.size !== 1 || !raw || !/^-?(?:0|[1-9]\d{0,15})$/.test(raw)) return invalidMission();
  const missionId = Number(raw);
  if (!Number.isSafeInteger(missionId) || String(missionId) !== raw) return invalidMission();
  const hint = finalHints.get(missionId);
  if (!hint) return Response.json({ error: 'Mission not found' }, { status: 404, headers });
  return Response.json({ missionId, hint }, { headers });
}

function invalidMission(): Response {
  return Response.json({ error: 'Invalid mission ID' }, { status: 400, headers });
}
