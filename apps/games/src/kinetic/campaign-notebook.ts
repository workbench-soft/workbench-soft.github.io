import { campaignId, curatedMission } from '../shared/machine-curated-campaign.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { locked } from '../shared/machine-levels.ts';
import type { EditorState } from './state.ts';
import { campaignRecords } from './campaign-notebook-revisions.ts';
import { openCampaignNotebook } from './campaign-notebook-storage.ts';
import { notebookKey } from './campaign-notebook-record.ts';
import type { CampaignRunMetrics } from './campaign-notebook-result.ts';
export type { CampaignRecord } from './campaign-notebook-record.ts';

type Observation = { level: number; runId?: string; key?: string; queue: Promise<void> };
const observations = new WeakMap<EditorState, Observation>();
const changed = () => window.dispatchEvent(new Event('kinetic-campaign-updated'));

export async function loadCampaignRecords(level?: number) {
  const db = await openCampaignNotebook();
  try {
    const records = (await db.list()).filter((record) =>
      level === undefined ? !!curatedMission(record.level) : campaignId(record.level) === campaignId(level),
    );
    const current = await Promise.all(
      records.map(async (record) => {
        const identity = await currentMissionProgressIdentity(record.level);
        return identity && notebookKey(identity) === record.key ? record : undefined;
      }),
    );
    return campaignRecords(
      current.filter((record) => record !== undefined),
      level,
    );
  } finally {
    db.close();
  }
}

export async function recordCampaignHint(level: number, stage: number) {
  const identity = await currentMissionProgressIdentity(level);
  if (!identity || !curatedMission(level)) return;
  const db = await openCampaignNotebook();
  try {
    await db.hint(identity, stage);
  } finally {
    db.close();
  }
  changed();
}

// Attempts and best part counts describe runs observed on this device. They
// never issue personal credit or replace the server's completion ledger.
export function observeCampaign(s: EditorState, metrics?: CampaignRunMetrics) {
  if (!s.connected || s.member?.role === 'viewer' || (!metrics && !curatedMission(s.level))) return;
  let state = observations.get(s);
  if (!state) {
    state = { level: s.level, queue: Promise.resolve() };
    observations.set(s, state);
  }
  if (state.level !== s.level || s.phase === 'edit') {
    state.level = s.level;
    state.runId = undefined;
    state.key = undefined;
  }
  // Reconnect may observe a newer completed run without seeing it running.
  // Never attach that victory to a stale locally remembered run ID.
  state.runId = s.phase === 'edit' ? undefined : s.runControl?.runId;
  const runId = state.runId;
  if (!runId || (!s.running && !s.won)) return;
  const level = s.level;
  const won = s.won;
  const room = s.room;
  const parts = s.design.parts.filter((part) => !locked(part.id)).length;
  const key = JSON.stringify([level, room, runId, won]);
  if (state.key === key) return state.queue;
  state.key = key;
  const target = state;
  state.queue = state.queue
    .then(async () => {
      const identity = await currentMissionProgressIdentity(level);
      if (!identity) return;
      const db = await openCampaignNotebook();
      try {
        await db.run(identity, room, runId, won, parts, metrics);
      } finally {
        db.close();
      }
      changed();
    })
    .catch(() => {
      target.key = undefined;
    });
  return state.queue;
}
