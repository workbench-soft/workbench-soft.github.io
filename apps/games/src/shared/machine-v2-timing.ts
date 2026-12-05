import { V2Build } from './machine-v2-build.ts';
import { v2Drive } from './machine-v2-drive.ts';
import { v2Source } from './machine-v2-sources.ts';
import type { V2PatternId } from './machine-v2-patterns.ts';

export function v2Timing(build: V2Build, pattern: V2PatternId, value: number) {
  const clocked = pattern !== 'delayed-start';
  const source = v2Source(build, clocked ? 'clock' : 'manual');
  if (pattern === 'remember-pulse') {
    const named = (value & 8) !== 0;
    const memory = build.add(named ? 'latch' : 'toggle', 'memory', 300, 100);
    build.connect(source, memory, 'signal', named ? 'set' : undefined);
    if (named) {
      const reset = v2Source(build, 'manual', 'reset', 160, false);
      reset.part.y = 210;
      build.connect(reset, memory, 'signal', 'reset');
      memory.route = [...source.route, memory.ref];
    }
    const { motor } = v2Drive(build, memory, value);
    build.puzzle.level.goals[0].evidence = {
      schemaVersion: 1,
      sequence: [build.event(memory, motor, { minTick: 1, maxTick: 1, minDuration: 45 })],
    };
    return;
  }
  if (pattern === 'pulse-count') {
    const fragment = (['edge', 'pulse', 'relay'] as const)[(value >>> 4) % 3];
    const shape = build.add(fragment, 'shape', 240, 100);
    const counter = build.add('counter', 'counter', 360, 100);
    build.connect(source, shape);
    build.connect(shape, counter);
    const { motor } = v2Drive(build, counter, value);
    build.puzzle.level.goals[0].evidence = {
      schemaVersion: 1,
      sequence: [build.event(counter, motor, { minTick: 121, maxTick: 121, minDuration: 12 })],
    };
    return;
  }
  const registered = pattern === 'registered-order';
  const input = registered ? build.add('register', 'register', 230, 100) : source;
  if (registered) build.connect(source, input);
  const delay = registered ? 1 + ((value >>> 5) % 18) : 6 + ((value >>> 5) % 115);
  const stage = build.add('delay', 'delay', registered ? 350 : 280, 100, false, { delayTicks: delay });
  build.connect(input, stage);
  const { motor } = v2Drive(build, stage, value);
  const output = build.event(stage, motor, {
    minTick: delay + (registered ? 2 : 1),
    maxTick: delay + (registered ? 2 : 1),
    minDuration: registered ? 6 : 12,
  });
  build.puzzle.level.goals[0].evidence = {
    schemaVersion: 1,
    sequence: registered
      ? [
          build.event(source, input, { minTick: 1, maxTick: 1 }),
          build.event(input, stage, { minDelay: 1, maxDelay: 1 }),
          { ...output, minDelay: delay, maxDelay: delay },
        ]
      : [output],
  };
  build.puzzle.level.description += ' Required output starts at tick ' + output.minTick + '.';
}
