import { V2Build } from './machine-v2-build.ts';
import { v2Drive } from './machine-v2-drive.ts';
import { v2Source } from './machine-v2-sources.ts';
import type { V2PatternId } from './machine-v2-patterns.ts';

export function v2Logic(build: V2Build, pattern: V2PatternId, value: number) {
  const physical = pattern === 'two-permissions';
  const quiet = pattern === 'quiet-permission';
  const fragment = physical ? 'and' : quiet ? 'nor' : pattern === 'exclusive-permission' ? 'xor' : 'nand';
  const swap = (value & 8) !== 0;
  const sourceA = v2Source(
    build,
    physical ? (value & 16 ? 'pressure' : 'optical') : 'manual',
    'source-a',
    100,
    !quiet && !swap,
  );
  const sourceB = v2Source(
    build,
    physical ? (value & 32 ? 'pressure' : 'optical') : 'manual',
    'source-b',
    240,
    !quiet && swap,
  );
  const gate = build.add(fragment, 'logic', 340, 100);
  build.connect(sourceA, gate);
  build.connect(sourceB, gate);
  // Parallel inputs have no causal ordering. Prove each exact read below,
  // then require only the ordered common trunk toward the receiver.
  gate.route = [gate.ref];
  const filtered = (value & 64) !== 0;
  const output = filtered ? build.add('debounce', 'filter', 460, 100) : gate;
  if (filtered) build.connect(gate, output);
  const { receiver } = v2Drive(build, output, value);
  for (const input of [sourceA, sourceB]) {
    const high = physical || !!input.part.switchOn;
    build.goal(receiver, {
      ...build.puzzle.level.goals[0],
      evidence: {
        schemaVersion: 1,
        sequence: [
          build.event(input, gate, { type: high ? 'signal-high' : 'signal-low', minDuration: physical ? 1 : 12 }),
        ],
      },
    });
  }
}
