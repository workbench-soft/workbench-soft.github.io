import { bodies, STEP, type Kind, type Part } from '../shared/machine.ts';
import { shapedSpec } from '../shared/machine-part-shape.ts';
import { exampleScene } from './part-works-with.ts';

export const EXAMPLE_TICKS = 150;
export const EXAMPLE_CYCLE_TICKS = EXAMPLE_TICKS + 30;
export const EXAMPLE_STEP_MS = STEP * 1000;

function viewBox(parts: readonly Part[]): string {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const part of parts) {
    const { w, h } = shapedSpec(part);
    const c = Math.abs(Math.cos(part.a)),
      s = Math.abs(Math.sin(part.a));
    const x = (w * c + h * s) / 2,
      y = (w * s + h * c) / 2;
    left = Math.min(left, part.x - x);
    right = Math.max(right, part.x + x);
    top = Math.min(top, part.y - y);
    bottom = Math.max(bottom, part.y + y);
  }
  const width = Math.max(200, right - left + 48);
  const height = Math.max(150, bottom - top + 48);
  return [(left + right - width) / 2, (top + bottom - height) / 2, width, height].join(' ');
}

let step: typeof import('../shared/machine-physics.ts').step | undefined;
export const examplePhysicsReady = () => step !== undefined;
/** The preview shows its first picture at once; the physics engine loads when a preview opens. */
export async function loadExamplePhysics() {
  ({ step } = await import('../shared/machine-physics.ts'));
}

/** Cache one deterministic run, including its final hold; subsequent cycles need no physics. */
export function partExampleLoop(kind: Kind) {
  const initial = exampleScene(kind);
  const frames: Part[][] = [initial];
  let live: ReturnType<typeof bodies> | undefined;
  return {
    viewBox: viewBox(initial),
    at(tick: number): Part[] {
      const target = Math.min(EXAMPLE_TICKS, tick % EXAMPLE_CYCLE_TICKS);
      if (!step) return initial;
      if (frames.length <= target) {
        live ??= bodies({ parts: initial, links: [] });
        while (frames.length <= target) {
          step(live, []);
          frames.push(live.map((part) => ({ ...part })));
        }
        if (frames.length > EXAMPLE_TICKS) live = undefined;
      }
      return frames[target]!;
    },
  };
}
