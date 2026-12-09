import { PARTS } from './machine-catalog.ts';
import type { Entry } from './machine-physics-bodies.ts';

export function sampleRockers(entries: readonly Entry[], active: Set<string>, history: Set<string>) {
  const rockers = entries.flatMap(({ model, body }) => {
    const threshold = PARTS[model.kind].rockAngle;
    return threshold === undefined ? [] : [{ id: model.id, angle: model.a, body, threshold }];
  });
  return () => {
    for (const rocker of rockers) {
      if (rocker.body.getAngle() - rocker.angle >= rocker.threshold) {
        active.add(rocker.id);
        history.add(rocker.id);
      } else {
        active.delete(rocker.id);
      }
    }
  };
}
