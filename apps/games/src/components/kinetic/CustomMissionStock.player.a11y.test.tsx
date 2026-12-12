// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { buttonNamed } from './dom-test-support.ts';

const challenge = customAttemptFixture();
challenge.level.inventory = { beam: 1, ramp: 1 };
const placed = [part('player-0', 'beam', 480, 300)];
afterEach(() => render(null, document.body));

describe('Player stock at the total budget', () => {
  beforeEach(() => {
    render(<CustomPlayerPanel challenge={challenge} initial={placed} onClose={() => undefined} />, document.body);
  });

  it('disables new placements at total budget even when other types remain', () => {
    expect(buttonNamed('Add part')?.disabled).toBe(true);
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
