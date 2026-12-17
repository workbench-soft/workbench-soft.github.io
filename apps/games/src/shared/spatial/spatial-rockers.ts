import { setRemoteSignal } from '../machine-signal-graph.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { conjugate, multiply } from './spatial-pose.ts';
import { spatialSensorState } from './spatial-sensor-state.ts';

/** Sample the signed twist around the hinge's local z axis before the wire graph. */
export function spatialRockers(entries: SpatialEntry[], items: Body[]) {
  const rockers = entries.flatMap(({ model, body, pivot }) => {
    const threshold = PARTS[model.kind].rockAngle;
    if (!pivot || threshold === undefined) return [];
    return [{ id: model.id, body, inverseRest: conjugate(pivot.body1().rotation()), threshold }];
  });
  if (rockers.length) spatialSensorState(items);
  return () => {
    for (const { id, body, inverseRest, threshold } of rockers) {
      const { z, w } = multiply(inverseRest, body.rotation());
      const angle = 2 * Math.atan2(w < 0 ? -z : z, Math.abs(w));
      setRemoteSignal(items, id, angle >= threshold);
    }
  };
}
