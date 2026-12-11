import { randomBytes } from 'node:crypto';

export const PROFILE_SECRET = 'PROFILE_CREATION_ADMISSION_SECRET';
type Binding = Record<string, unknown>;

export function deploymentBindings(value: unknown): Binding[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid Worker settings');
  const response = value as Binding;
  const result = response.result as Binding | undefined;
  if (response.success !== true || !result || !Array.isArray(result.bindings))
    throw Error('Worker settings unavailable');
  return result.bindings.map((binding: unknown) => {
    if (!binding || typeof binding !== 'object' || Array.isArray(binding)) throw Error('Invalid Worker binding');
    return binding as Binding;
  });
}

function findBinding(bindings: Binding[], name: string) {
  const matches = bindings.filter((entry) => entry.name === name);
  if (matches.length > 1) throw Error('Ambiguous Worker binding');
  return matches[0];
}

function hasSecret(bindings: Binding[]) {
  const secret = findBinding(bindings, PROFILE_SECRET);
  if (!secret) return false;
  if (secret.type !== 'secret_text') throw Error('Profile admission binding is not a secret');
  return true;
}

export function prepareProfileSecret(bindings: Binding[], generate = () => randomBytes(32).toString('hex')) {
  if (hasSecret(bindings)) return;
  for (const name of ['PROFILE_API_ENABLED', 'PROFILE_ERASURE_ENABLED']) {
    const flag = findBinding(bindings, name);
    if (flag?.type !== 'plain_text' || flag.text !== '0') throw Error('Profile flags must be disabled to provision');
  }
  const secret = generate();
  if (!/^[a-f0-9]{64}$/.test(secret)) throw Error('Invalid generated admission key');
  return { [PROFILE_SECRET]: secret };
}

/** Before a deploy, the live Worker lacks limiters this deploy adds; check those only after it. */
export function verifyProfileDeployment(bindings: Binding[], deployed = true) {
  if (!hasSecret(bindings)) throw Error('Profile admission secret missing after deployment');
  const added = deployed ? ['ROOM_CREATE_LIMIT'] : [];
  for (const name of ['PROFILE_SOURCE_LIMIT', 'PROFILE_LOCATION_LIMIT', ...added]) {
    const limiter = findBinding(bindings, name);
    if (limiter?.type !== 'ratelimit') throw Error('Profile rate-limit binding missing after deployment');
  }
}

export function profileDeploymentState(bindings: Binding[]) {
  const flags = ['PROFILE_API_ENABLED', 'PROFILE_ERASURE_ENABLED'].map((name) => {
    const flag = findBinding(bindings, name);
    if (flag?.type !== 'plain_text' || (flag.text !== '0' && flag.text !== '1'))
      throw Error('Invalid profile deployment flag');
    return flag.text;
  });
  if (flags[0] !== flags[1]) throw Error('Profile creation and deletion must be activated together');
  return flags[0] === '1' ? 'enabled' : 'disabled';
}

// The reviewed config keeps each flag on its own line. Fail closed on
// missing, duplicated or unexpected declarations rather than guessing.
export function profileConfigState(config: string) {
  const declarations = [...config.matchAll(/"(PROFILE_API_ENABLED|PROFILE_ERASURE_ENABLED)"\s*:\s*([^,\r\n}]+)/g)];
  return profileDeploymentState(
    declarations.map(([, name, value]) => ({
      name,
      type: 'plain_text',
      text: /^"([01])"$/.exec(value.trim())?.[1],
    })),
  );
}

export function profileDeploymentArgs(state: ReturnType<typeof profileDeploymentState>) {
  const value = state === 'enabled' ? '1' : '0';
  return ['--var', 'PROFILE_API_ENABLED:' + value, '--var', 'PROFILE_ERASURE_ENABLED:' + value];
}

// Once profiles exist, a routine deploy must preserve their deletion path.
export function assertProfileDeploymentTransition(
  before: ReturnType<typeof profileDeploymentState>,
  target: ReturnType<typeof profileDeploymentState>,
) {
  if (before === 'enabled' && target === 'disabled') throw Error('Cannot disable live profile deletion');
}
