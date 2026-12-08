import { status, type Profile } from './kinetic-profile-acceptance-http.ts';
import {
  community,
  expectCommunity,
  decide,
  inspectListing,
  catalog,
  eraseProfile,
} from './kinetic-community-acceptance-http.ts';
import type { CustomRevision } from '../worker/machine-custom-publication-verify.ts';
import type { CommunitySummary } from '../src/shared/machine-community-summary.ts';

type Listing = { summary: CommunitySummary; revision: CustomRevision };

export async function verifyModeration(moderator: Profile, author: Profile, reporter: Profile, a: Listing, b: Listing) {
  const first = a.summary.listingId;
  const second = b.summary.listingId;
  const inspect = { listingId: first };
  const report = { listingId: first, reason: 'other' };
  status(await community('review', {}, author), 403, 'Ordinary author cannot moderate');
  status(await community('review-read', inspect, author), 403, 'Ordinary author cannot inspect review');
  status(await decide(author, first, 'pending', 0), 403, 'Ordinary author cannot approve');
  status(await community('review'), 403, 'Anonymous review denied');
  await expectCommunity(await community('review', {}, moderator), {
    listings: [
      { summary: a.summary, state: 'pending', reasons: [] },
      { summary: b.summary, state: 'pending', reasons: [] },
    ],
  });
  await inspectListing(moderator, a.summary, a.revision, 'pending', []);
  status(await decide(moderator, first, 'flagged', 0), 409, 'Stale review state denied');
  await expectCommunity(await decide(moderator, first, 'pending', 0), { decided: true });
  await catalog([a.summary]);
  await expectCommunity(await community('read', inspect), { revision: a.revision });
  await inspectListing(moderator, b.summary, b.revision, 'pending', []);
  await expectCommunity(await decide(moderator, second, 'pending', 0), { decided: true });
  await catalog([a.summary, b.summary]);
  status(await community('withdraw', { listingId: second }, author), 404, 'Cross-owner withdrawal denied');
  status(await community('report', report), 403, 'Anonymous report denied');
  await expectCommunity(await community('report', report, reporter), { result: 'recorded' });
  await expectCommunity(await community('report', report, reporter), { result: 'duplicate' });
  await catalog([b.summary]);
  status(await community('read', inspect), 404, 'Quarantined mission is not public');
  await inspectListing(moderator, a.summary, a.revision, 'flagged', ['other']);
  status(await decide(moderator, first, 'flagged', 0), 409, 'Stale report count denied');
  await eraseProfile(reporter);
  status(await community('report', report, reporter), 403, 'Erased reporter cannot report');
  await catalog([b.summary]);
  await inspectListing(moderator, a.summary, a.revision, 'flagged', ['other']);
  await expectCommunity(await decide(moderator, first, 'flagged', 1), { decided: true });
  await catalog([a.summary, b.summary]);
}
