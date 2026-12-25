import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { CURATED_SOURCES } from '../src/shared/machine-curated-source.ts';
import { campaignId } from '../src/shared/machine-curated-campaign.ts';
import { LANGS } from '../src/shared/langs.ts';
import { translatedFinalHint } from './machine-campaign-hint-text.ts';
import { WALLED_MISSIONS } from '../src/shared/walled/missions.ts';
import { FINAL_HINTS_A } from '../src/shared/walled/final-hints-a.ts';
import { FINAL_HINTS_B } from '../src/shared/walled/final-hints-b.ts';
import { SPATIAL_MISSIONS } from '../src/shared/spatial-missions/missions.ts';
import { spatialFinal } from '../src/shared/spatial-missions/final-hints.ts';
import { rampPose } from '../src/shared/spatial-missions/geometry.ts';
import { WORKSHOP_MISSIONS } from '../src/shared/workshop/missions.ts';
import { WORKSHOP_FINAL } from '../src/shared/workshop/builder.ts';
import { WALLED3D_LATE_MISSIONS, WALLED3D_MISSIONS } from '../src/shared/walled3d/missions.ts';
import { WALLED3D_FINAL } from '../src/shared/walled3d/builder.ts';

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
// Chapters 11, 12 and 13 ship their construction hint in every screen language.
const walledFinal = [...FINAL_HINTS_A, ...FINAL_HINTS_B];
const translated = new Map<number, readonly string[]>([
  ...WALLED_MISSIONS.map(({ level }, index) => [ids.get(level)!, walledFinal[index]] as const),
  ...SPATIAL_MISSIONS.map(({ level, solution }) => [ids.get(level)!, spatialFinal(solution.map(rampPose))] as const),
  ...WORKSHOP_MISSIONS.map(({ level }) => [campaignId(ids.get(level)!), WORKSHOP_FINAL.get(level)!] as const),
  ...[...WALLED3D_MISSIONS, ...WALLED3D_LATE_MISSIONS].map(
    ({ level }) => [ids.get(level)!, WALLED3D_FINAL.get(level)!] as const,
  ),
]);
const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };

export function campaignHintResponse(request: Request): Response {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Expected GET' }, { status: 405, headers: { ...headers, Allow: 'GET' } });
  }
  const url = new URL(request.url);
  if (url.search.length > 64) return invalidMission();
  const raw = url.searchParams.get('mission');
  const lang = url.searchParams.get('lang') ?? 'en';
  const langIndex = (LANGS as readonly string[]).indexOf(lang);
  if (url.searchParams.size !== (url.searchParams.has('lang') ? 2 : 1) || langIndex < 0) return invalidMission();
  if (!raw || !/^-?(?:0|[1-9]\d{0,15})$/.test(raw)) return invalidMission();
  const missionId = Number(raw);
  if (!Number.isSafeInteger(missionId) || String(missionId) !== raw) return invalidMission();
  // A room can still run the mission a revision replaced; both have the same construction.
  const listed = campaignId(missionId);
  const hint = translated.get(listed)?.[langIndex] ?? translatedFinalHint(lang, listed) ?? finalHints.get(listed);
  if (!hint) return Response.json({ error: 'Mission not found' }, { status: 404, headers });
  return Response.json({ missionId, hint }, { headers });
}

function invalidMission(): Response {
  return Response.json({ error: 'Invalid mission ID' }, { status: 400, headers });
}
