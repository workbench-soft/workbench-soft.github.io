import type { Link, Part } from './machine.ts';

export function validNamedPort(type: unknown, port: unknown): boolean {
  return port === undefined || (type === 'wire' && (port === 'set' || port === 'reset'));
}

export function chooseWireRole(to: Part, links: Link[], requested?: Link['targetPort']): Link['targetPort'] | false {
  if (to.kind !== 'setResetLatch') return requested === undefined ? undefined : false;
  const used = new Set(
    links.filter((link) => link.type === 'wire' && link.to === to.id).map((link) => link.targetPort),
  );
  const available = (['set', 'reset'] as const).filter((port) => !used.has(port));
  if (requested !== undefined) return available.includes(requested) ? requested : false;
  return available[0] ?? false;
}

export function copyLink({ id, from, to, length, type, targetPort }: Link): Link {
  return { id, from, to, length, ...(type ? { type } : {}), ...(targetPort ? { targetPort } : {}) };
}

export function linkSignature(link: Link) {
  const base = [link.id, link.from, link.to, link.length, link.type ?? null];
  return link.targetPort === undefined ? base : [...base, link.targetPort];
}
