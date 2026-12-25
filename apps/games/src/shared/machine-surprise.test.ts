import { describe, expect, it } from 'vitest';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { hasState } from './machine-part-state.ts';
import { SURPRISE_PARTS } from './machine-surprise-catalog.ts';
import { at, find, floor, link, run } from './machine-surprise-test-kit.ts';

describe('W18 G11 toys and surprise mechanisms', () => {
  it('keeps each new part inside the physical bounds', () => {
    for (const spec of Object.values(SURPRISE_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('pops a balloon on a needle or a spinning pulley, not on a still one', () => {
    const needle = run([at('balloon', 'balloon', 400, 300), at('needle', 'needle', 400, 240)], 60);
    expect(hasState(needle, 'balloon', 'popped')).toBe(true);
    expect(find(needle, 'balloon').y).toBeLessThan(-1000);
    expect(
      hasState(run([at('balloon', 'balloon', 400, 300), at('gear', 'pulleyDrive', 400, 230)], 60), 'balloon', 'popped'),
    ).toBe(true);
    expect(
      hasState(run([at('balloon', 'balloon', 400, 300), at('gear', 'pulleySmall', 400, 230)], 60), 'balloon', 'popped'),
    ).toBe(false);
  });

  it('cuts a rope on HIGH and leaves a belt turning', () => {
    const parts = [
      at('anchor', 'ropeAnchor', 400, 100),
      at('ball', 'ball', 400, 220),
      at('scissors', 'scissors', 400, 160),
      at('switch', 'manualSwitch', 250, 100, { switchOn: true }),
      at('drive', 'pulleyDrive', 300, 320),
      at('idler', 'pulleySmall', 500, 320),
      at('blade', 'scissors', 400, 320),
    ];
    const links = [
      link('anchor', 'ball', 'rope', 120),
      link('switch', 'scissors', 'wire'),
      link('switch', 'blade', 'wire'),
      link('drive', 'idler', 'belt'),
    ];
    const items = run(parts, 40, links);
    expect(hasState(items, 'ball', 'cut')).toBe(true);
    expect(find(items, 'ball').y).toBeGreaterThan(260);
    expect(Math.abs(find(items, 'idler').a)).toBeGreaterThan(0.5);
  });

  it('stops a winch from pulling a load whose rope is cut', () => {
    const parts = [
      at('winch', 'lightWinch', 400, 100),
      at('crate', 'crate', 400, 400),
      at('scissors', 'scissors', 400, 200),
      at('switch', 'manualSwitch', 250, 100, { switchOn: true }),
      at('floor', 'longBeam', 400, 430),
    ];
    const rope = link('winch', 'crate', 'rope', 300);
    expect(find(run(parts, 60, [rope]), 'crate').y).toBeLessThan(390);
    expect(find(run(parts, 60, [rope, link('switch', 'scissors', 'wire')]), 'crate').y).toBeGreaterThan(395);
  });

  it('springs the jack-in-the-box after half a belt turn and breaks the vase', () => {
    const parts = [
      floor,
      at('drive', 'pulleyDrive', 250, 400),
      at('jack', 'jackBox', 390, 430),
      at('vase', 'vase', 460, 433),
    ];
    expect(hasState(run(parts, 30, [link('drive', 'jack', 'belt')]), 'vase', 'broken')).toBe(false);
    expect(hasState(run(parts, 120, [link('drive', 'jack', 'belt')]), 'vase', 'broken')).toBe(true);
    expect(hasState(run(parts, 120), 'vase', 'broken')).toBe(false);
  });
});
