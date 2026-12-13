import { openPersonalProgress } from './personal-progress-storage.ts';
import { openRecentProjects } from './recent-project-storage.ts';
import { openLocalDrafts } from './local-draft-storage.ts';
import type { RecentProject } from './recent-project-record.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { lastDraft } from './local-route.ts';
import { readLastRoom } from './room-resume.ts';
import { browserStorage } from './library-preferences.ts';
import { readCampaignSession } from './campaign-session.ts';
import { CAMPAIGN_SERIES, type CampaignSeriesId } from '../shared/machine-campaign-series.ts';

export type MenuDestination = { kind: 'room' | 'draft'; id: string };
export type MenuData = {
  completed?: ReadonlySet<number>;
  recent: RecentProject[];
  drafts: LocalDraft[];
  started: ReadonlySet<CampaignSeriesId>;
  next?: MenuDestination;
};

async function progress() {
  const db = await openPersonalProgress();
  try {
    return new Set((await db.list()).map((entry) => entry.level));
  } finally {
    db.close();
  }
}

async function recentProjects() {
  const db = await openRecentProjects();
  try {
    return await db.list();
  } finally {
    db.close();
  }
}

async function localProjects() {
  const db = await openLocalDrafts();
  try {
    return await db.list();
  } finally {
    db.close();
  }
}

export function menuContinue(recent: RecentProject[], drafts: LocalDraft[], draft?: string, room?: string | null) {
  if (draft && drafts.some((entry) => entry.id === draft)) return { kind: 'draft', id: draft } as const;
  const previous = recent.find((entry) => entry.room === room) ?? recent[0];
  if (previous) return { kind: 'room', id: previous.room } as const;
  if (drafts[0]) return { kind: 'draft', id: drafts[0].id } as const;
}

export async function loadMenuData(): Promise<MenuData> {
  const [p, r, d] = await Promise.allSettled([progress(), recentProjects(), localProjects()]);
  const recent = r.status === 'fulfilled' ? r.value : [];
  const drafts = d.status === 'fulfilled' ? d.value : [];
  const store = browserStorage();
  const started = new Set(
    CAMPAIGN_SERIES.filter(
      ({ id }) => store && (readCampaignSession(store, id, false) || readCampaignSession(store, id, true)),
    ).map(({ id }) => id),
  );
  return {
    completed: p.status === 'fulfilled' ? p.value : undefined,
    recent,
    drafts,
    started,
    next: menuContinue(recent, drafts, lastDraft(), readLastRoom()),
  };
}
