// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerConnections } from './CustomPlayerConnections.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import { part, type ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { buttonNamed } from './dom-test-support.ts';

const design = {
  parts: [part('ball', 'ball', 480, 100), part('plank', 'plank', 480, 300), part('mount', 'rigidMount', 600, 300)],
  links: [{ id: 'w', from: 'mount', to: 'plank', length: 120, type: 'weld' as const }],
};
const options = {
  title: 'Hold the plank',
  description: 'Fix the plank.',
  hint: '',
  targetId: 'ball',
  lockedIds: ['plank'],
  x: 480,
  y: 270,
};
const challenge = playerChallengeFromDraft(createCustomDraft(design, options));
const plain = customAttemptFixture();
const mount = part('player-0', 'rigidMount', 600, 300);
const wires: [string, string][] = [['player-0', 'challenge-1']];
const onChange = vi.fn<(wires: ReferenceWire[]) => boolean>(() => true);
afterEach(() => render(null, document.body));

describe('Custom mission connection choice', () => {
  beforeEach(async () => {
    onChange.mockClear();
    render(
      <CustomPlayerConnections challenge={challenge} placed={[mount]} wires={[]} onChange={onChange} />,
      document.body,
    );
    const [first, second] = document.querySelectorAll('select');
    first!.value = 'player-0';
    first!.dispatchEvent(new Event('change', { bubbles: true }));
    second!.value = 'challenge-1';
    second!.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (buttonNamed('Connect parts')?.disabled !== false)
        throw new Error("Expected buttonNamed('Connect parts')?.disabled to be false");
    });
    buttonNamed('Connect parts')?.click();
  });

  it('shows the budget per kind and connects two chosen parts', () => {
    expect(document.body.textContent).toContain('Rigid joints: 0 of 1');
    expect(onChange).toHaveBeenCalledWith([['player-0', 'challenge-1']]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Placed custom mission connection removal', () => {
  beforeEach(() => {
    onChange.mockClear();
    render(
      <CustomPlayerConnections challenge={challenge} placed={[mount]} wires={wires} onChange={onChange} />,
      document.body,
    );
    buttonNamed('Remove connection 1')?.click();
  });

  it('lists placed connections with a remove button each', () => {
    expect(document.body.textContent).toContain('Rigid joints: 1 of 1');
    expect(document.body.textContent).toMatch(/Connection 1: .+ \(player-0\) to .+ \(challenge-1\)/);
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Custom mission without a connection budget', () => {
  beforeEach(() => {
    render(
      <main>
        <h1>Kinetic</h1>
        <CustomPlayerConnections challenge={plain} placed={[]} wires={[]} onChange={() => true} />
      </main>,
      document.body,
    );
  });

  it('stays hidden for missions without a connection budget', () => {
    expect(document.querySelector('fieldset')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
