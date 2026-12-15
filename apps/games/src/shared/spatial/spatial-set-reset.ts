type Source = Readonly<{ id: string }>;

/** The active bit is the retained state; named SET is its provenance, even while SET is low. */
export function spatialSetResetSources<T extends Source>(
  id: string,
  namedInputs: Readonly<{ set?: T; reset?: T }> | undefined,
  active: ReadonlySet<string>,
): T[] | undefined {
  const { set, reset } = namedInputs ?? {};
  if (!set || !reset || active.has(reset.id)) return undefined;
  return active.has(set.id) || active.has(id) ? [set] : undefined;
}
