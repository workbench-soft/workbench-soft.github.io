import type { V2Channel, V2Edge } from './machine-v2-types.ts';
import type { V2FragmentId } from './machine-v2-fragments.ts';

export function v2GraphEdge(
  from: string,
  to: string,
  channel: V2Channel,
  port?: 'set' | 'reset',
  fragment?: V2FragmentId,
): V2Edge {
  return {
    from,
    to,
    channel,
    ...(channel === 'signal'
      ? ({ sourcePort: 'signal-out', targetPort: port ?? 'signal-in' } as const)
      : channel === 'gear' || channel === 'belt'
        ? ({ sourcePort: 'axle', targetPort: 'axle' } as const)
        : {}),
    ...(fragment ? { fragment } : {}),
  };
}
