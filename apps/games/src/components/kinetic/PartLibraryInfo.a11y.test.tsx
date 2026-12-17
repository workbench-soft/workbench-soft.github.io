// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

afterEach(() => render(null, document.body));

describe('Part library information', () => {
  it('is accessible when closed', async () => {
    render(<PartLibraryInfo kind="ball" favorite={false} onFavorite={() => {}} />, document.body);
    await expect(document.body).toBeAccessible();
  });

  it('opens on its own surface, supports Escape and restores focus', async () => {
    render(
      <aside id="library-panel">
        <div class="panel-body">
          <PartLibraryInfo kind="cushion" />
        </div>
        <div id="part-about-overlay" />
      </aside>,
      document.body,
    );
    const trigger = document.querySelector<HTMLButtonElement>('.part-about-trigger')!;
    await act(() => trigger.click());
    expect(document.querySelector('#part-about-overlay .part-about-panel')).not.toBeNull();
    expect(document.querySelector('.panel-body')?.hasAttribute('inert')).toBe(true);
    expect(document.activeElement?.getAttribute('aria-label')).toContain('Close');
    expect(document.querySelectorAll('#part-purpose-cushion')).toHaveLength(1);
    await expect(document.body).toBeAccessible();
    await act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(document.querySelector('.part-about-panel')).toBeNull();
    expect(document.querySelector('.panel-body')?.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
