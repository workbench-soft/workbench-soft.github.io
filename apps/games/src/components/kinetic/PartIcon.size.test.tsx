// @vitest-environment jsdom
import { render } from 'preact';
import { describe, expect, it } from 'vitest';
import type { Kind } from '../../shared/machine.ts';
import { PartIcon } from './PartIcon.tsx';

const body = (kind: Kind) => {
  const root = document.createElement('div');
  render(<PartIcon kind={kind} />, root);
  const rect = root.querySelector('rect')!;
  return { width: Number(rect.getAttribute('width')), height: Number(rect.getAttribute('height')) };
};

describe('part icon size', () => {
  it.each(['relay', 'timerSecond', 'manualSwitch'] as Kind[])('fills the 100 by 64 icon with a %s', (kind) => {
    const { width, height } = body(kind);
    expect(height).toBeGreaterThanOrEqual(40);
    expect(height).toBeLessThanOrEqual(48);
    expect(width).toBeLessThanOrEqual(76);
  });
});
