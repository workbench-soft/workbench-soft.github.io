// LOAD4: the browser build ships the mission lists empty and fills them on demand
// (scripts/kinetic-mission-data.ts). The Worker, the tests and the scripts see them full.

/** The length a mission list has once filled. The browser build marks it on the empty list. */
export const expectedLength = (list: readonly unknown[]): number =>
  (list as { expected?: number }).expected ?? list.length;

/** A value built from a list, built again whenever the list has grown. */
export function fromList<T>(list: readonly unknown[], build: () => T): () => T {
  let size = -1;
  let value: T;
  return () => {
    if (size !== list.length) {
      value = build();
      size = list.length;
    }
    return value;
  };
}
