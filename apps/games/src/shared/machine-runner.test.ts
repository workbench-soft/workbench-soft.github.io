import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Link, type Part } from './machine.ts';
import { validSwitchTarget } from './machine-run-switch-events.ts';
import { step } from './machine-physics.ts';
import { hasSignal } from './machine-signal-graph.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { RUNNER_PARTS } from './machine-runner-catalog.ts';

const belt = (from: string, to: string): Link => ({ id: from + '-' + to, from, to, length: 200, type: 'belt' });
const at = (id: string, kind: Part['kind'], x: number, y = 300, a = 0): Part => ({ id, kind, x, y, a });

function run(parts: Part[], links: Link[], ticks: number, each?: (items: ReturnType<typeof bodies>) => void) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) {
    step(items, links);
    each?.(items);
  }
  return items;
}
const spin = (items: ReturnType<typeof bodies>, id: string) => items.find((item) => item.id === id)!.spin;

describe('G07 belt runners', () => {
  it('keeps every runner profile inside its physical bounds', () => {
    for (const spec of Object.values(RUNNER_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('turns a generator through a belt and reports HIGH only while it turns fast', () => {
    const parts = [at('wheel', 'runnerWheel', 300), at('gen', 'beltGenerator', 520)];
    const items = run(parts, [belt('wheel', 'gen')], 240);
    expect(Math.abs(spin(items, 'gen'))).toBeGreaterThan(1.2);
    expect(hasSignal(items, 'gen')).toBe(true);
    const idle = run([at('gen', 'beltGenerator', 520)], [], 60);
    expect(hasSignal(idle, 'gen')).toBe(false);
  });

  it('slips under overload: the driven rim lags the driver', () => {
    const parts = [at('wheel', 'runnerWheel', 300), at('load', 'flywheel', 520)];
    const items = run(parts, [belt('wheel', 'load')], 60);
    const driver = Math.abs(spin(items, 'wheel')) * 47;
    const driven = Math.abs(spin(items, 'load'));
    expect(driven).toBeGreaterThan(0);
    expect(driven * 32).toBeLessThan(driver * 0.9);
  });

  it('runs the mouse motor only for its charge after a push', () => {
    const parts = [at('mouse', 'bumpRunner', 400), at('ball', 'ball', 400, 200), at('pulley', 'pulleySmall', 560)];
    const seen: number[] = [];
    run(parts, [belt('mouse', 'pulley')], 520, (items) => seen.push(Math.abs(spin(items, 'pulley'))));
    expect(Math.max(...seen.slice(0, 200))).toBeGreaterThan(2);
    const still = run(
      [at('mouse', 'bumpRunner', 400), at('pulley', 'pulleySmall', 560)],
      [belt('mouse', 'pulley')],
      200,
    );
    expect(Math.abs(spin(still, 'pulley'))).toBeLessThan(0.05);
  });

  it('turns the hand crank only while its lever is on', () => {
    const lever = { ...at('crank', 'handCrank', 300), switchOn: true };
    expect(isPart(lever)).toBe(true);
    expect(validSwitchTarget(lever, false)).toBe(true);
    const off = run([at('crank', 'handCrank', 300), at('p', 'pulleySmall', 480)], [belt('crank', 'p')], 120);
    expect(Math.abs(spin(off, 'p'))).toBeLessThan(0.05);
    const on = run(
      [{ ...at('crank', 'handCrank', 300), switchOn: true }, at('p', 'pulleySmall', 480)],
      [belt('crank', 'p')],
      120,
    );
    expect(Math.abs(spin(on, 'p'))).toBeGreaterThan(2);
  });

  it('spins a windmill in a fan stream and a belt fan pushes a ball harder when fast', () => {
    const items = run([at('fan', 'fan', 200), at('mill', 'windmill', 330)], [], 240);
    expect(Math.abs(spin(items, 'mill'))).toBeGreaterThan(0.5);
    const blown = (speedy: boolean) => {
      const drive = speedy ? 'pulleyDrive' : 'pulleySmall';
      const parts = [at('d', drive, 200, 300), at('bf', 'beltFan', 400, 300), at('ball', 'cork', 470, 300)];
      return run(parts, [belt('d', 'bf')], 90).find((item) => item.id === 'ball')!.x;
    };
    expect(blown(true)).toBeGreaterThan(blown(false) + 5);
  });

  it('lets a toy cart running on the drum turn it', () => {
    const parts = [at('drum', 'drumTreadmill', 400, 300), at('cart', 'toyRoadster', 400, 208)];
    const items = run(parts, [], 240);
    expect(Math.abs(spin(items, 'drum'))).toBeGreaterThan(1);
    const cart = items.find((item) => item.id === 'cart')!;
    expect(Math.abs(cart.x - 400)).toBeLessThan(60);
  });
});
