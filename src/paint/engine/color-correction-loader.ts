export function createCorrectionLoader<T>(importer: () => Promise<T>) {
  let loaded: T | undefined;
  let pending: Promise<T> | undefined;

  function load(): Promise<T> {
    if (loaded !== undefined) return Promise.resolve(loaded);
    if (!pending) {
      pending = Promise.resolve()
        .then(importer)
        .then(
          (value) => {
            loaded = value;
            pending = undefined;
            return value;
          },
          (error: unknown) => {
            pending = undefined;
            throw error;
          },
        );
    }
    return pending;
  }

  return {
    load,
    current() {
      if (loaded === undefined) throw new Error('Correction renderer unavailable.');
      return loaded;
    },
  };
}
