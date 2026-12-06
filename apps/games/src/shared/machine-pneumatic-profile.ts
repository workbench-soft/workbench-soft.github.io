export type PneumaticProfile =
  | { role: 'source'; pressure: number }
  | { role: 'valve' }
  | { role: 'cylinder'; area: number; speed: number; returnForce: number };

export const MAX_HOSE_LENGTH = 720;
export const AIR_FAN_OUT = 4;
