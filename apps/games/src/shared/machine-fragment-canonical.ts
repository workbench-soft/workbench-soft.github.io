import { isBlueprint } from './machine-blueprint-schema.ts';
import { isPart, type Blueprint, type Part } from './machine.ts';
import { copyPart } from './machine-part-settings.ts';
import { copyLink } from './machine-wire-roles.ts';

const known = (value: object, canonical: object) => Object.keys(value).every((key) => Object.hasOwn(canonical, key));

export function isCanonicalFragmentPart(value: unknown): value is Part {
  return isPart(value) && known(value, copyPart(value));
}

export function isFragmentBlueprint(value: unknown): value is Blueprint {
  return (
    isBlueprint(value) &&
    value.parts.length > 0 &&
    value.parts.every(isCanonicalFragmentPart) &&
    value.links.every((link) => known(link, copyLink(link)))
  );
}

export const isFragmentId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
