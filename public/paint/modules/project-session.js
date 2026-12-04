// Generated from src/paint/engine/project-session.ts. Do not edit directly.
export function createProjectSession(makeId) {
  let id = makeId();
  let name = 'Untitled';
  let original = null;
  let load = null;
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
    finishLoad(owner) {
      if (load === owner) load = null;
    },
    reset() {
      id = makeId();
      name = 'Untitled';
      original = null;
    },
    adopt(baseline, label, draftId) {
      if (draftId) id = draftId;
      name = label || 'Untitled';
      original = baseline;
    },
    rememberOriginal(state) {
      if (original !== null) return false;
      original = state;
      return true;
    },
  };
}
