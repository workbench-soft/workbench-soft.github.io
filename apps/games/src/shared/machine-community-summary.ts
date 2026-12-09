import { isMissionRecord, matchesMissionValue } from './machine-custom-canonical.ts';
import { customMissionText } from './machine-custom-draft.ts';
import { isCustomRevisionId } from './machine-custom-revision-id.ts';
import { LIMIT, PARTS, type Kind } from './machine.ts';
import type { PlayerChallenge } from './machine-custom-player.ts';
import { isCustomTickLimit } from './machine-custom-time.ts';
import { COMMUNITY_LIMIT } from './machine-community-rules.ts';

// One message per decoded shape keeps the public catalogue errors uniform.
function invalid(shape: 'summary' | 'catalog'): never {
  throw Error(shape === 'summary' ? 'Invalid community mission summary.' : 'Invalid community catalog.');
}

export type CommunitySummary = {
  listingId: string;
  revisionId: string;
  title: string;
  description: string;
  budget: number;
  maxTicks: number;
  kinds: Kind[];
};

// A conservative structural filter, not an automatic content approval.
export function communityText(value: string, limit: number) {
  const text = customMissionText(value, limit);
  if (/[<>\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u.test(text))
    throw Error('Public mission text must be plain text without hidden formatting.');
  if (/(?:https?:\/\/|www\.|\S+@\S+\.\S+)/i.test(text))
    throw Error('Remove links and contact addresses from public mission text.');
  return text;
}

export function communitySummary(listingId: string, revisionId: string, challenge: PlayerChallenge): CommunitySummary {
  const { level, maxTicks } = challenge;
  const kinds = [
    ...new Set([...level.parts.map((p) => p.kind), ...(Object.keys(level.inventory) as Kind[])]),
  ].toSorted();
  return {
    listingId,
    revisionId,
    title: communityText(level.title, 80),
    description: communityText(level.description, 400),
    budget: level.budget,
    maxTicks,
    kinds,
  };
}

export function decodeCommunitySummary(value: unknown): CommunitySummary {
  if (
    !isMissionRecord(value) ||
    !isCustomRevisionId(value.listingId) ||
    !isCustomRevisionId(value.revisionId) ||
    typeof value.title !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.budget !== 'number' ||
    !Number.isInteger(value.budget) ||
    value.budget < 1 ||
    value.budget > LIMIT ||
    !isCustomTickLimit(value.maxTicks) ||
    !Array.isArray(value.kinds) ||
    !value.kinds.length ||
    value.kinds.length > Object.keys(PARTS).length ||
    !value.kinds.every((kind): kind is Kind => typeof kind === 'string' && Object.hasOwn(PARTS, kind))
  )
    invalid('summary');
  const result: CommunitySummary = {
    listingId: value.listingId,
    revisionId: value.revisionId,
    title: communityText(value.title, 80),
    description: communityText(value.description, 400),
    budget: value.budget,
    maxTicks: value.maxTicks,
    kinds: [...new Set(value.kinds)].toSorted(),
  };
  if (!matchesMissionValue(value, result)) invalid('summary');
  return result;
}

// The public catalog holds only approved summaries: bounded, unique and with no extra fields.
export function decodeCommunityCatalog(value: unknown): CommunitySummary[] {
  if (!isMissionRecord(value) || !Array.isArray(value.listings) || value.listings.length > COMMUNITY_LIMIT)
    invalid('catalog');
  const listings = value.listings.map(decodeCommunitySummary);
  if (
    new Set(listings.map((item) => item.listingId)).size !== listings.length ||
    !matchesMissionValue(value, { listings })
  )
    invalid('catalog');
  return listings;
}
