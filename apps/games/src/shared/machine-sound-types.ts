export type MachineSoundImpact = {
  id: string;
  material: 'wood' | 'metal' | 'rubber' | 'glass' | 'soft' | 'bell' | 'gong' | 'squeak';
  level: number;
};

export type MachineSoundLoop = {
  id: string;
  kind: 'motor' | 'fan' | 'hamster' | 'belt' | 'wheel';
  speed: number;
};

export type MachineSoundFrame = {
  impacts: MachineSoundImpact[];
  loops: MachineSoundLoop[];
};
