import { validProfileId } from '../worker/machine-profile-credential.ts';
import { profileDeploymentState } from './kinetic-profile-deploy-policy.ts';
import {
  configuredFlags,
  flag,
  publicationDeploymentState,
  type PublicationState,
} from './kinetic-publication-deploy-policy.ts';

export type CommunityState = PublicationState;
type Binding = Record<string, unknown>;
const community = 'COMMUNITY_API_ENABLED';
const activation = 'COMMUNITY_ACTIVATION_PENDING';

export function communityDeploymentState(bindings: Binding[]): CommunityState {
  return flag(bindings, community) === '1' ? 'enabled' : 'disabled';
}

// A reviewed config edit is the only way to turn community on. Turning it off is
// an emergency kill switch and stays allowed at any time.
export function communityDeploymentPlan(
  bindings: Binding[],
  local: string,
  reviewed: string,
  prerequisites: { profiles: CommunityState; publication: CommunityState },
  moderator = process.env.KINETIC_COMMUNITY_MODERATOR_PROFILE_ID ?? '',
) {
  if (communityDeploymentState(configuredFlags(local)) !== 'disabled')
    throw Error('Local community defaults must remain disabled');
  const before = communityDeploymentState(bindings);
  const reviewedFlags = configuredFlags(reviewed);
  const target = communityDeploymentState(reviewedFlags);
  const pending = flag(reviewedFlags, activation) === '1';
  if (pending && target === 'disabled') throw Error('Community activation verification requires enabled community');
  if (target === 'disabled') return { before, target, activating: false };
  if (prerequisites.profiles !== 'enabled' || profileDeploymentState(bindings) !== 'enabled')
    throw Error('Community requires live profiles and deletion');
  if (prerequisites.publication !== 'enabled' || publicationDeploymentState(bindings) !== 'enabled')
    throw Error('Community requires live private publication');
  if (!validProfileId(moderator))
    throw Error(
      before === 'enabled'
        ? 'Cannot remove the moderator while community is live'
        : 'Community requires a reviewed moderator selection',
    );
  if (before === 'disabled' && !pending) throw Error('First community activation requires pending verification');
  return { before, target, activating: pending };
}
