import { PARTS, type Blueprint, type Kind, type Link, type Part } from './machine.ts';
import type { Specialty } from './machine-mode-types.ts';

// N06 permissions come from catalogue data (the signal contract), never from
// display names or CSS. Powered actuators are physical bodies: the mechanic
// places them and the electrician wires their signal input.
export function kindSpecialty(kind: Kind): Exclude<Specialty, 'operator'> {
  const signal = PARTS[kind]?.signal;
  return signal && signal !== 'actuator' ? 'electrician' : 'mechanic';
}

export function linkSpecialty(link: Pick<Link, 'type'>): Exclude<Specialty, 'operator'> {
  return link.type === 'wire' ? 'electrician' : 'mechanic';
}

export const SPECIALTY_REGISTRY: Readonly<Record<string, Exclude<Specialty, 'operator'>>> = Object.freeze(
  Object.fromEntries(Object.keys(PARTS).map((kind) => [kind, kindSpecialty(kind as Kind)])),
);

const samePart = (a: Part, b: Part) => JSON.stringify(a) === JSON.stringify(b);
const linkKey = (link: Link) => JSON.stringify([link.id, link.from, link.to, link.type ?? null, link.targetPort]);

// Specialties needed for the difference between two blueprints. Group
// metadata alone needs no specialty beyond building access.
export function changeSpecialties(before: Blueprint, after: Blueprint): Set<Specialty> {
  const needed = new Set<Specialty>();
  const old = new Map(before.parts.map((part) => [part.id, part]));
  const next = new Map(after.parts.map((part) => [part.id, part]));
  for (const [id, part] of next) {
    const prior = old.get(id);
    if (!prior || !samePart(prior, part)) needed.add(kindSpecialty(part.kind));
  }
  for (const [id, part] of old) if (!next.has(id)) needed.add(kindSpecialty(part.kind));
  const oldLinks = new Set(before.links.map(linkKey));
  const newLinks = new Set(after.links.map(linkKey));
  for (const link of after.links) if (!oldLinks.has(linkKey(link))) needed.add(linkSpecialty(link));
  for (const link of before.links) if (!newLinks.has(linkKey(link))) needed.add(linkSpecialty(link));
  return needed;
}

// Stable, synchronous FNV-1a fingerprint used to detect a committed turn.
export function designHash(design: Blueprint): string {
  const text = JSON.stringify(design);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0') + ':' + text.length;
}
