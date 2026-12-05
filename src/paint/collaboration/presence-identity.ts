import type { PresenceIdentity } from './presence-types';

export const presenceColorPattern = /^#[a-f\d]{6}$/i;

export function validatePresenceIdentity(value: unknown): PresenceIdentity {
  const identity = value as PresenceIdentity;
  if (
    !identity ||
    typeof identity.name !== 'string' ||
    !identity.name.trim() ||
    identity.name.length > 80 ||
    [...identity.name].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) ||
    typeof identity.color !== 'string' ||
    !presenceColorPattern.test(identity.color)
  )
    throw new TypeError('Invalid participant name or color.');
  return Object.freeze({ name: identity.name.trim(), color: identity.color.toLowerCase() });
}
