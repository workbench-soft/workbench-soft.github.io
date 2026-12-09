import { noOffscreen, sameOffscreen, type Offscreen } from './offscreen-model.ts';

const latest = new WeakMap<object, Offscreen>();

export function setOffscreen(owner: object, counts: Offscreen) {
  const changed = !sameOffscreen(latest.get(owner) ?? noOffscreen, counts);
  latest.set(owner, counts);
  return changed;
}

export function outsideCount(owner: object) {
  return (latest.get(owner) ?? noOffscreen).total;
}
