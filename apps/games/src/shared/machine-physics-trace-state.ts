import type { Body } from './machine.ts';
import type { Trace } from './machine-physics-event-types.ts';

// Shared observation access; reading a trace never advances or drains physics.
export const physicsTraces = new WeakMap<Body[], Trace>();
