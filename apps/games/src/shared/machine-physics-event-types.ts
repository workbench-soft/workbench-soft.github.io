type EventIdentity = Readonly<{ sourceId: string; targetId: string; tick: number }>;
type SignalPorts = Readonly<{ sourcePort: 'signal-out'; targetPort: 'signal-in' | 'set' | 'reset' }>;

export type PhysicsEvent = EventIdentity &
  (
    | { readonly type: 'contact' | 'field' | 'gate' | 'hazard' }
    | { readonly type: 'pneumatic-pressure'; readonly sourcePort: 'air-out'; readonly targetPort: 'air-in' }
    | (SignalPorts & { readonly type: 'signal-high' })
    | (SignalPorts & { readonly type: 'signal-low' })
    | { readonly type: 'transmission-load'; readonly sourcePort: 'axle'; readonly targetPort: 'axle' }
    | { readonly type: 'transmission-power'; readonly sourcePort: 'axle'; readonly targetPort: 'axle' }
  );

export type Trace = {
  tick: number;
  events: PhysicsEvent[];
  endTicks: number[];
  lastEpisode: Map<string, number>;
  truncated: boolean;
};
