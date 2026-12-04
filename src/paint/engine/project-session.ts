// The project identity is independent of document revisions and shared raster data.
export function createProjectSession<S>(makeId: () => string) {
  let id = makeId();
  let name = 'Untitled';
  let original: S | null = null;
  let load: symbol | null = null;
  return {
    get id() {
      return id;
    },
    get name() {
      return name;
    },
    get original() {
      return original;
    },
    get loading() {
      return load !== null;
    },
    beginLoad() {
      if (load) return null;
      load = Symbol();
      return load;
    },
    finishLoad(owner: symbol) {
      if (load === owner) load = null;
    },
    reset() {
      id = makeId();
      name = 'Untitled';
      original = null;
    },
    adopt(baseline: S, label: string, draftId?: string | null) {
      if (draftId) id = draftId;
      name = label || 'Untitled';
      original = baseline;
    },
    rememberOriginal(state: S) {
      if (original !== null) return false;
      original = state;
      return true;
    },
  };
}

export type ProjectSession<S> = ReturnType<typeof createProjectSession<S>>;
