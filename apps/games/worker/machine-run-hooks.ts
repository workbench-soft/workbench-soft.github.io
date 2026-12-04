export type RunHooks = {
  hasPeers: () => boolean;
  broadcast: (value: unknown) => void;
  changed: () => void;
  victory: () => void;
  checkpoint?: () => void;
};

export const TIMEOUT_NOTICE = {
  t: 'notice',
  message: 'Time limit reached. Reset the machine or edit your design to try again.',
};

export function reportOverload(pendingTicks: number, hooks: RunHooks) {
  console.warn('KINETIC_RUN_OVERLOAD', { pendingTicks });
  hooks.broadcast({
    t: 'notice',
    message: 'Simulation paused due to server overload. Resume or simplify the machine.',
  });
}
