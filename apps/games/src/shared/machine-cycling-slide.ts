import { slideJoint } from './machine-linear-physics.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { PARTS } from './machine-catalog.ts';

export function cyclingSlideUpdater(entries: readonly Entry[]) {
  const mechanisms = entries.flatMap(({ model, body }) => {
    if (!PARTS[model.kind].reciprocating) return [];
    const joint = slideJoint(body);
    return joint ? [{ joint, speed: joint.getMotorSpeed(), slack: 0.005 }] : [];
  });
  return () => {
    for (const { joint, speed, slack } of mechanisms) {
      const position = joint.getJointTranslation();
      if (joint.getMotorSpeed() > 0 && position >= joint.getUpperLimit() - slack) joint.setMotorSpeed(-speed);
      else if (joint.getMotorSpeed() < 0 && position <= joint.getLowerLimit() + slack) joint.setMotorSpeed(speed);
    }
  };
}
