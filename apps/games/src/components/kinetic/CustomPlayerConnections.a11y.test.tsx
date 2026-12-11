// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerConnections } from './CustomPlayerConnections.tsx';
import { CustomMissionConnectionBudget } from './CustomMissionConnectionBudget.tsx';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../../shared/machine-custom-player.ts';
import { part, type ReferenceWire } from '../../shared/machine-puzzle-builder.ts';
import type { CustomConnections } from '../../shared/machine-custom-connections.ts';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { connectionCopy } from '../../kinetic/custom-connection-copy.ts';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';

afterEach(() => render(null, document.body));
const button = (text: string) => [...document.querySelectorAll('button')].find((b) => b.textContent === text);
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
const mount = part('player-0', 'rigidMount', 600, 300);
const choose = (select: HTMLSelectElement, value: string) => {
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
};

describe('Accessible custom mission connections', () => {
  it('shows the budget per kind and connects two chosen parts', async () => {
    const challenge = playerChallengeFromDraft(createCustomDraft(design, options));
    const onChange = vi.fn<(wires: ReferenceWire[]) => boolean>(() => true);
    render(
      <CustomPlayerConnections challenge={challenge} placed={[mount]} wires={[]} onChange={onChange} />,
      document.body,
    );
    expect(document.body.textContent).toContain('Rigid joints: 0 of 1');
    const [first, second] = document.querySelectorAll('select');
    choose(first!, 'player-0');
    choose(second!, 'challenge-1');
    await vi.waitFor(() => expect(button('Connect parts')?.disabled).toBe(false));
    button('Connect parts')?.click();
    expect(onChange).toHaveBeenCalledWith([['player-0', 'challenge-1']]);
    await expect(document.body).toBeAccessible();
  });

  it('lists placed connections with a remove button each', async () => {
    const challenge = playerChallengeFromDraft(createCustomDraft(design, options));
    const onChange = vi.fn<(wires: ReferenceWire[]) => boolean>(() => true);
    const wires: [string, string][] = [['player-0', 'challenge-1']];
    render(
      <CustomPlayerConnections challenge={challenge} placed={[mount]} wires={wires} onChange={onChange} />,
      document.body,
    );
    expect(document.body.textContent).toContain('Rigid joints: 1 of 1');
    expect(document.body.textContent).toMatch(/Connection 1: .+ \(player-0\) to .+ \(challenge-1\)/);
    button('Remove connection 1')?.click();
    expect(onChange).toHaveBeenCalledWith([]);
    await expect(document.body).toBeAccessible();
  });

  it('stays hidden for missions without a connection budget', () => {
    render(
      <CustomPlayerConnections challenge={customAttemptFixture()} placed={[]} wires={[]} onChange={() => true} />,
      document.body,
    );
    expect(document.querySelector('fieldset')).toBeNull();
  });

  it('lets the author raise each budget from what the reference uses', async () => {
    const onChange = vi.fn<(connections: CustomConnections | undefined) => void>();
    render(<CustomMissionConnectionBudget design={design} options={options} onChange={onChange} />, document.body);
    document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    expect(onChange).toHaveBeenCalledWith({ welds: 1 });
    render(
      <CustomMissionConnectionBudget
        design={design}
        options={{ ...options, connections: { welds: 1 } }}
        onChange={onChange}
      />,
      document.body,
    );
    expect(document.querySelector<HTMLInputElement>('input[name="custom-connections-welds"]')?.min).toBe('1');
    await expect(document.body).toBeAccessible();
  });

  it('names every connection kind in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(connectionCopy(lang).welds).not.toBe(lang === 'en' ? '' : 'Rigid joints');
  });
});
