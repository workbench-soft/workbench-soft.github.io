export type PresencePoint = Readonly<{ x: number; y: number }>;
export type PresenceSize = Readonly<{ width: number; height: number }>;
export type PresenceSelection = Readonly<{ x: number; y: number; w: number; h: number }>;
export type PresenceIdentity = Readonly<{ name: string; color: string }>;
export type PresenceStroke = Readonly<{
  id: number;
  tool: string;
  width: number;
  color: string;
  opacity: number;
  points: readonly PresencePoint[];
}>;
export type PresenceSample = Readonly<{
  tool: string | null;
  cursor: PresencePoint | null;
  selection: PresenceSelection | null;
  stroke: PresenceStroke | null;
}>;
export type PaintPresence = PresenceSample & Readonly<{ version: 1; user: PresenceIdentity }>;
export type PresencePeer = PaintPresence & Readonly<{ clientId: number }>;
export type PresenceParticipant = PresenceIdentity & Readonly<{ clientId: number; tool: string | null; self: boolean }>;

// The caller supplies an already authorized awareness channel. Its fields never grant permissions.
export type PresenceAwareness = {
  clientID: number;
  getStates: () => Map<number, unknown>;
  setLocalStateField: (field: string, value: unknown) => void;
  on: (event: 'change', listener: () => void) => void;
  off: (event: 'change', listener: () => void) => void;
};
export type PresenceEnginePort = {
  getLocal: () => PresenceSample;
  subscribe: (
    listener: (sample: PresenceSample, immediate: boolean) => void,
    render: typeof import('../engine/shared-presence-render').renderSharedPresence,
  ) => () => void;
  clearLocal: () => void;
  show: (peers: readonly PresencePeer[]) => void;
};
export type PresenceScheduler = {
  now: () => number;
  schedule: (callback: () => void, delay: number) => unknown;
  cancel: (handle: unknown) => void;
};
export const emptyPresence: PresenceSample = Object.freeze({ tool: null, cursor: null, selection: null, stroke: null });
export const maxPresencePeers = 32;
export const maxPresencePoints = 128;
