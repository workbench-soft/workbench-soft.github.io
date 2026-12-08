import { profileDeploymentState } from './kinetic-profile-deploy-policy.ts';

export type PublicationState = 'enabled' | 'disabled';
type Binding = Record<string, unknown>;
const publication = 'CUSTOM_PUBLICATION_ENABLED';
const community = 'COMMUNITY_API_ENABLED';

function flag(bindings: Binding[], name: string) {
  const matches = bindings.filter((binding) => binding.name === name);
  if (matches.length !== 1) throw Error('Missing or ambiguous publication flag');
  const binding = matches[0];
  if (binding.type !== 'plain_text' || (binding.text !== '0' && binding.text !== '1'))
    throw Error('Invalid publication flag');
  return binding.text;
}

export function publicationDeploymentState(bindings: Binding[]): PublicationState {
  if (flag(bindings, community) !== '0') throw Error('Community activation requires separate review');
  return flag(bindings, publication) === '1' ? 'enabled' : 'disabled';
}

export function publicationConfigState(config: string) {
  const declarations = [...config.matchAll(/"(CUSTOM_PUBLICATION_ENABLED|COMMUNITY_API_ENABLED)"\s*:\s*([^,\r\n}]+)/g)];
  return publicationDeploymentState(
    declarations.map(([, name, value]) => ({ name, type: 'plain_text', text: /^"([01])"$/.exec(value.trim())?.[1] })),
  );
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
  return { target, activating: before === 'disabled' && target === 'enabled' };
}

export function publicationDeploymentArgs(state: PublicationState) {
  return ['--var', publication + ':' + (state === 'enabled' ? '1' : '0'), '--var', community + ':0'];
}
