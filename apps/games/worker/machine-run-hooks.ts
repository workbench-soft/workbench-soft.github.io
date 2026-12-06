export type RunHooks = {
  hasPeers: () => boolean;
  broadcast: (value: unknown) => void;
  changed: () => void;
  victory: () => void;
  checkpoint?: () => void;
  observed?: (force?: boolean) => void;
  frameBudget?: () => number;
};
