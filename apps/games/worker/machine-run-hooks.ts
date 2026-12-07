export type RunHooks = {
  hasPeers: () => boolean;
  broadcast: (value: unknown) => void;
  changed: () => void;
  victory: () => void;
  checkpoint?: () => boolean | void;
  observed?: (force?: boolean) => void;
  frameBudget?: () => number;
};
