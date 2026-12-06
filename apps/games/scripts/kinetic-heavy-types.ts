export type Capture = {
  socket: WebSocket;
  participant?: string;
  negotiated: boolean;
  phase?: string;
  parts?: number;
  runId?: string;
  frames: string[];
  count: number;
  started?: number;
  finished?: number;
  failure?: string;
};
export type SoakWindow = Window & { kineticSoak?: Capture[] };
