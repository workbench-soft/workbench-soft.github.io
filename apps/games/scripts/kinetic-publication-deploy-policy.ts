import { profileDeploymentState } from './kinetic-profile-deploy-policy.ts';

export type PublicationState = 'enabled' | 'disabled';
type Binding = Record<string, unknown>;
const publication = 'CUSTOM_PUBLICATION_ENABLED';
const community = 'COMMUNITY_API_ENABLED';
const activation = 'PRIVATE_PUBLICATION_ACTIVATION_PENDING';

export function flag(bindings: Binding[], name: string) {
  const matches = bindings.filter((binding) => binding.name === name);
  if (matches.length !== 1) throw Error('Missing or ambiguous publication flag');
  const binding = matches[0];
  if (binding.type !== 'plain_text' || (binding.text !== '0' && binding.text !== '1'))
    throw Error('Invalid publication flag');
  return binding.text;
}

export function publicationDeploymentState(bindings: Binding[]): PublicationState {
  flag(bindings, community);
  return flag(bindings, publication) === '1' ? 'enabled' : 'disabled';
}

export function configuredFlags(config: string) {
  const declarations = [...config.matchAll(/"([A-Z_]+)"\s*:\s*([^,\r\n}]+)/g)];
  return declarations.map(([, name, value]) => {
    const text = /^"([01])"$/.exec(value.trim())?.[1];
    return { name, type: 'plain_text', text };
  });
}

export function publicationConfigState(config: string) {
  return publicationDeploymentState(configuredFlags(config));
}

export function publicationDeploymentPlan(
  bindings: Binding[],
  local: string,
  reviewed: string,
  profiles: ReturnType<typeof profileDeploymentState>,
) {
  if (publicationConfigState(local) !== 'disabled') throw Error('Local publication defaults must remain disabled');
  const before = publicationDeploymentState(bindings);
  const target = publicationConfigState(reviewed);
  if (target === 'enabled' && (profiles !== 'enabled' || profileDeploymentState(bindings) !== 'enabled'))
    throw Error('Publication requires previously activated profiles and deletion');
  if (before === 'enabled' && target === 'disabled') throw Error('Cannot silently disable live private missions');
  const pending = flag(configuredFlags(reviewed), activation) === '1';
  if (pending && target === 'disabled') throw Error('Activation verification requires enabled publication');
  if (before === 'disabled' && target === 'enabled' && !pending)
    throw Error('First publication activation requires pending verification');
  return { target, activating: pending };
}

const bit = (state: PublicationState) => (state === 'enabled' ? '1' : '0');

// Community uses the same enabled/disabled shape; its own policy plans the value.
export function publicationDeploymentArgs(state: PublicationState, communityState: PublicationState = 'disabled') {
  return ['--var', publication + ':' + bit(state), '--var', community + ':' + bit(communityState)];
}
