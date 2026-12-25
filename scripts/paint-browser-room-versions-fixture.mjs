// UI-only versions of a shared project. No artwork is stored or replaced.
export function roomVersionsFixture() {
  const item = { revision: 'r', width: 960, height: 600, layers: 3, expiresAt: Date.UTC(2027, 0, 5) };
  const done = async () => {};
  return {
    generations: async () => ({
      epoch: 4,
      revision: 'r4',
      retained: ['resize', 'checkpoint', 'restore'].map((reason, index) => ({ ...item, reason, epoch: index + 1 })),
    }),
    checkpoint: done,
    recoverGeneration: done,
    restoreGeneration: done,
    retireGeneration: done,
  };
}
