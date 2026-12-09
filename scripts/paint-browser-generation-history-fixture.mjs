export function generationHistoryFixture({ calls, shared, state }) {
  let retained = true;
  return {
    checkpoint: async () => {
      calls.push(['checkpoint']);
      shared('owner', state().epoch + 1);
    },
    generations: async () => ({
      epoch: state().epoch ?? 2,
      revision: 10,
      retained: retained
        ? [
            {
              epoch: (state().epoch ?? 2) - 1,
              revision: 8,
              expiresAt: 2000000000000,
              reason: 'resize',
              width: 640,
              height: 480,
              layers: 3,
            },
          ]
        : [],
    }),
    recoverGeneration: async (epoch, selection) => {
      calls.push(selection ? ['recoverGeneration', epoch, selection] : ['recoverGeneration', epoch]);
      shared('viewer', epoch);
    },
    restoreGeneration: async (epoch, selection) => {
      calls.push(selection ? ['restoreGeneration', epoch, selection] : ['restoreGeneration', epoch]);
      shared('editor', state().epoch + 1);
    },
    resetRetained: () => {
      retained = true;
    },
    retireGeneration: async (epoch, selection) => {
      calls.push(selection ? ['retireGeneration', epoch, selection] : ['retireGeneration', epoch]);
      retained = false;
    },
  };
}
