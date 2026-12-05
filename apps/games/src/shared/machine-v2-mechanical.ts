import { V2Build } from './machine-v2-build.ts';
import { v2Branch } from './machine-v2-drive.ts';
import { v2Source, V2_SOURCES } from './machine-v2-sources.ts';
import type { V2PatternId } from './machine-v2-patterns.ts';

export function v2Mechanical(build: V2Build, pattern: V2PatternId, value: number) {
  if (pattern === 'resisting-load') {
    const driver = build.add('resisting-load', 'drive', 480 + build.jitter, 300);
    const load = build.body('gearDrive', 'resisting-load', 'load', 544, 300);
    build.connect(driver, load, 'gear', undefined, 'gear-mesh');
    build.goal(load, {
      kind: 'spin',
      spin: -2.7,
      viaIds: [driver.ref],
      evidence: {
        schemaVersion: 1,
        sequence: [
          {
            type: 'transmission-power',
            sourceId: driver.ref,
            targetId: load.ref,
            sourcePort: 'axle',
            targetPort: 'axle',
            minDuration: 8 + ((value >>> 5) % 25),
          },
        ],
      },
    });
    return;
  }
  if (pattern === 'automatic-stop') {
    const source = v2Source(build, 'optical');
    const invert = build.add('not', 'inverter', 310, 180);
    build.connect(source, invert);
    const wheel = build.add('wheel', 'wheel', 560, 300, true);
    build.connect(invert, wheel);
    build.goal(wheel, {
      kind: 'stop',
      evidence: {
        schemaVersion: 1,
        sequence: [
          build.event(invert, wheel, { minDuration: 12 }),
          build.event(invert, wheel, { type: 'signal-low', minDuration: 12 }),
        ],
      },
    });
    return;
  }
  const source = v2Source(build, V2_SOURCES[(value >>> 4) % V2_SOURCES.length]);
  // Relay preserves even a short physical contact pulse; both receivers share its motor.
  const relay = build.add('relay', 'relay', 300, 100);
  build.connect(source, relay);
  v2Branch(build, relay, (value & 1) !== 0);
}
