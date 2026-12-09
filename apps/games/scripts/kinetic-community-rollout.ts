import assert from 'node:assert/strict';
import { moderatorReadinessPlan } from './kinetic-community-moderator-deploy.ts';
import { communityDeploymentPlan, communityDeploymentState } from './kinetic-community-deploy-policy.ts';
import { verifyCommunityBoundary } from './kinetic-community-live.ts';
import { waitForCommunityAcceptance } from './kinetic-profile-activation-gate.ts';
import type { PublicationState } from './kinetic-publication-deploy-policy.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = new URL('https://games.workbench-soft.com');
type Binding = Record<string, unknown>;

// Plans the community flag and moderator binding before deploy, then checks the
// deployed bindings and the anonymous live boundary after it.
export async function planCommunityRollout(
  previous: Binding[],
  local: string,
  reviewed: string,
  profiles: PublicationState,
  publication: PublicationState,
) {
  const plan = communityDeploymentPlan(previous, local, reviewed, { profiles, publication });
  const moderator = moderatorReadinessPlan(profiles, publication);
  const release = process.env.GITHUB_SHA;
  if (plan.activating) await waitForCommunityAcceptance(release, process.env.GITHUB_TOKEN);
  return {
    target: plan.target,
    args: moderator.args,
    async verify(deployed: Binding[]) {
      if (communityDeploymentState(deployed) !== plan.target) throw Error('Deployed community flag differs');
      moderator.verify(deployed);
      assert.ok(release && /^[a-f0-9]{40}$/.test(release), 'Exact community release required');
      const { listings } = await verifyCommunityBoundary(origin, plan.target);
      const evidence = {
        release,
        community: plan.target,
        previous: plan.before,
        activating: plan.activating,
        listings,
        anonymousModerationDenied: plan.target === 'enabled',
        moderatorReadinessClosed: plan.target === 'enabled',
      };
      console.info('KINETIC_COMMUNITY_DEPLOYMENT', JSON.stringify(evidence));
    },
  };
}
