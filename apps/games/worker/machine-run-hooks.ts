export type RunHooks = {
  hasPeers: () => boolean;
  broadcast: (value: unknown) => void;
  changed: () => void;
  victory: () => void;
  checkpoint?: () => void;
};

export function reportOverload(pendingTicks: number, hooks: RunHooks) {
  console.warn('KINETIC_RUN_OVERLOAD', { pendingTicks });
  hooks.broadcast({ t: 'notice', message: 'Simulation paused due to server overload. Resume or simplify the machine.' });
}
