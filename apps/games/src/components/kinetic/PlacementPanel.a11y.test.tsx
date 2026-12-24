// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { PlacementPanel } from './PlacementPanel.tsx';
import type { PlacementModel } from '../../kinetic/placement-ui.ts';

afterEach(() => render(null, document.body));

describe('Invalid part placement', () => {
  beforeEach(() => {
    const model = {
      name: 'Ramp',
      size: '44 × 44 px',
      angle: '0°',
      text: '-',
      error: 'Enter a finite decimal angle.',
      canPlace: false,
      finish: false,
      drawn: false,
      suggested: false,
      state: 'invalid',
      status: 'Fix the angle to place this part.',
    } satisfies PlacementModel;
    render(
      <PlacementPanel model={model} onAngle={() => {}} onRotate={() => {}} onPlace={() => {}} onCancel={() => {}} />,
      document.body,
    );
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
