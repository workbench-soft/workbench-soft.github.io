// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionReveal } from './CustomMissionReveal.tsx';
import { CustomPlayerReveal } from './CustomPlayerReveal.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { shown } from './dom-test-support.ts';

const solution = [part('player-0', 'beam', 480, 300)];
const plain = customAttemptFixture();
const shared = { ...plain, hint: 'Low beam', solution };
const onChange = vi.fn<(reveal?: string) => void>();
const onLoad = vi.fn<(parts: unknown[]) => boolean>(() => true);
afterEach(() => render(null, document.body));

describe('Author-shared help choice', () => {
  beforeEach(() => {
    onChange.mockClear();
    render(<CustomMissionReveal onChange={onChange} />, document.body);
    const select = document.querySelector('select')!;
    select.value = 'solution';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('lets the author pick what players may reveal', () => {
    expect(onChange).toHaveBeenCalledWith('solution');
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Author-shared help revealed by the player', () => {
  beforeEach(async () => {
    onLoad.mockClear();
    render(<CustomPlayerReveal challenge={shared} disabled={false} onLoad={onLoad} />, document.body);
    if (document.querySelector('details')?.open !== false)
      throw new Error("Expected document.querySelector('details')?.open to be false");
    document.querySelector('button')?.click();
    await vi.waitFor(() => {
      if (!shown('solution is loaded', '//output')) throw new Error("Missing 'solution is loaded'");
    });
  });

  it('shows shared help only on request and loads the solution', () => {
    expect(onLoad).toHaveBeenCalledWith(solution);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission without author-shared help', () => {
  beforeEach(() => {
    render(
      <main>
        <h1>Kinetic</h1>
        <div id="reveal">
          <CustomPlayerReveal challenge={plain} disabled={false} onLoad={onLoad} />
        </div>
      </main>,
      document.body,
    );
  });

  it('renders no help controls', () => {
    expect(document.querySelector('#reveal')?.textContent).toBe('');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
