// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Kind } from '../../shared/machine.ts';
import { PartIcon } from './PartIcon.tsx';

const kinds: Kind[] = ['relay', 'timerSecond', 'manualSwitch'];

afterEach(() => render(null, document.body));

describe('part icon size', () => {
  let bodies: { width: number; height: number }[];

  beforeEach(() => {
    render(
      <ul>
        {kinds.map((kind) => (
          <li key={kind}>
            <PartIcon kind={kind} /> {kind}
          </li>
        ))}
      </ul>,
      document.body,
    );
    bodies = Array.from(document.querySelectorAll('li')).map((item) => {
      const rect = item.querySelector('rect')!;
      return { width: Number(rect.getAttribute('width')), height: Number(rect.getAttribute('height')) };
    });
  });

  it('fills the 100 by 64 icon', () => {
    expect(bodies).toHaveLength(kinds.length);
    for (const { width, height } of bodies) {
      expect(height).toBeGreaterThanOrEqual(40);
      expect(height).toBeLessThanOrEqual(48);
      expect(width).toBeLessThanOrEqual(76);
    }
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
