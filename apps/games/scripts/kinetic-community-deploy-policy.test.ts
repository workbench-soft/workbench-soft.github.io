import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  communityDeploymentPlan,
  communityDeploymentState,
  type CommunityState,
} from './kinetic-community-deploy-policy.ts';

const moderator = 'a'.repeat(32);
type Prerequisites = { profiles: CommunityState; publication: CommunityState };
const live: Prerequisites = { profiles: 'enabled', publication: 'enabled' };
const read = (name: string) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const bindings = (community = '0', publication = '1', profiles = '1') => [
  ...['PROFILE_API_ENABLED', 'PROFILE_ERASURE_ENABLED'].map((name) => ({ name, type: 'plain_text', text: profiles })),
  { name: 'CUSTOM_PUBLICATION_ENABLED', type: 'plain_text', text: publication },
  { name: 'COMMUNITY_API_ENABLED', type: 'plain_text', text: community },
];
const config = (community = '0', pending = community) =>
  JSON.stringify({ COMMUNITY_API_ENABLED: community, COMMUNITY_ACTIVATION_PENDING: pending }, null, 2);
const local = '{ "vars": { "CUSTOM_PUBLICATION_ENABLED": "0", "COMMUNITY_API_ENABLED": "0" } }';
const plan = (live_: string, reviewed: string, selected = moderator, prerequisites = live) =>
  communityDeploymentPlan(bindings(live_), local, reviewed, prerequisites, selected);

describe('Reviewed community deployment policy', () => {
  it('keeps the community disabled by default and local defaults disabled', () => {
    expect(plan('0', config(), '')).toEqual({ before: 'disabled', target: 'disabled', activating: false });
    expect(communityDeploymentState(bindings('1'))).toBe('enabled');
    const enabledLocal = local.replace('"COMMUNITY_API_ENABLED": "0"', '"COMMUNITY_API_ENABLED": "1"');
    const run = () => communityDeploymentPlan(bindings(), enabledLocal, config(), live, moderator);
    expect(run).toThrow('Local community defaults must remain disabled');
    expect(() => plan('0', config('0').replace(/,\s*"COMMUNITY_ACTIVATION_PENDING": "0"/, ''))).toThrow(
      'Missing or ambiguous',
    );
  });

  it('keeps the checked-in production and local configs disabled', () => {
    const result = communityDeploymentPlan(
      bindings(),
      read('wrangler.jsonc'),
      read('kinetic-profile-production.json'),
      live,
      '',
    );
    expect(result).toEqual({ before: 'disabled', target: 'disabled', activating: false });
  });

  it('requires the pending marker for the first activation', () => {
    expect(plan('0', config('1'))).toEqual({ before: 'disabled', target: 'enabled', activating: true });
    expect(() => plan('0', config('1', '0'))).toThrow('First community activation requires pending verification');
    expect(() => plan('0', config('0', '1'))).toThrow('requires enabled community');
  });

  it('repeats verification while pending and allows clearing the marker once live', () => {
    expect(plan('1', config('1')).activating).toBe(true);
    expect(plan('1', config('1', '0'))).toEqual({ before: 'enabled', target: 'enabled', activating: false });
  });

  it('requires live profiles, deletion and private publication', () => {
    const noProfiles = { ...live, profiles: 'disabled' } as const satisfies Prerequisites;
    expect(() => plan('0', config('1'), moderator, noProfiles)).toThrow('live profiles and deletion');
    const liveProfilesOff = () => communityDeploymentPlan(bindings('0', '1', '0'), local, config('1'), live, moderator);
    expect(liveProfilesOff).toThrow('live profiles and deletion');
    const noPublication = { ...live, publication: 'disabled' } as const satisfies Prerequisites;
    expect(() => plan('0', config('1'), moderator, noPublication)).toThrow('live private publication');
    const livePublicationOff = () => communityDeploymentPlan(bindings('0', '0'), local, config('1'), live, moderator);
    expect(livePublicationOff).toThrow('live private publication');
  });

  it('requires a valid moderator and refuses removal while live', () => {
    expect(() => plan('0', config('1'), '')).toThrow('Community requires a reviewed moderator selection');
    expect(() => plan('0', config('1'), 'invalid')).toThrow('reviewed moderator selection');
    expect(() => plan('1', config('1', '0'), '')).toThrow('Cannot remove the moderator while community is live');
  });

  it('allows the kill switch at any time', () => {
    expect(plan('1', config('0'))).toEqual({ before: 'enabled', target: 'disabled', activating: false });
    expect(plan('1', config('0'), '').target).toBe('disabled');
    const lost = { profiles: 'disabled', publication: 'disabled' } as const satisfies Prerequisites;
    expect(plan('1', config('0'), '', lost).target).toBe('disabled');
  });
});
