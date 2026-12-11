// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionReveal } from './CustomMissionReveal.tsx';
import { CustomPlayerReveal } from './CustomPlayerReveal.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { revealCopy } from '../../kinetic/custom-reveal-copy.ts';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

afterEach(() => render(null, document.body));

describe('Author-shared help controls', () => {
  it('lets the author pick what players may reveal', async () => {
    const onChange = vi.fn<(reveal?: string) => void>();
    render(<CustomMissionReveal onChange={onChange} />, document.body);
    const select = document.querySelector('select')!;
    select.value = 'solution';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChange).toHaveBeenCalledWith('solution');
    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
    await expect(document.body).toBeAccessible();
  });

  it('shows shared help only on request and loads the solution', async () => {
    const solution = [part('player-0', 'beam', 480, 300)];
    const onLoad = vi.fn<(parts: unknown[]) => boolean>(() => true);
    const challenge = { ...customAttemptFixture(), hint: 'Low beam', solution };
    render(<CustomPlayerReveal challenge={challenge} disabled={false} onLoad={onLoad} />, document.body);
    expect(document.querySelector('details')?.open).toBe(false);
    document.querySelector('button')?.click();
    expect(onLoad).toHaveBeenCalledWith(solution);
    await vi.waitFor(() => expect(document.querySelector('output')?.textContent).toContain('solution is loaded'));
    await expect(document.body).toBeAccessible();
    render(<CustomPlayerReveal challenge={customAttemptFixture()} disabled={false} onLoad={onLoad} />, document.body);
    expect(document.body.textContent).toBe('');
  });

  it('ships every label in all nine languages', () => {
    for (const lang of KINETIC_LANGS) expect(revealCopy(lang).loadSolution.length).toBeGreaterThan(3);
  });
});
