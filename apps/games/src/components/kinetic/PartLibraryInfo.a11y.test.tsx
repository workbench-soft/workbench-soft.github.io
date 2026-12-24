// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

const library = (
  <aside id="library-panel">
    <div class="panel-body">
      <PartLibraryInfo kind="cushion" />
    </div>
    <div id="part-about-overlay" />
  </aside>
);
const trigger = () => document.querySelector<HTMLButtonElement>('.part-about-trigger')!;

afterEach(() => render(null, document.body));

describe('Part library information when closed', () => {
  beforeEach(() => {
    render(<PartLibraryInfo kind="ball" favorite={false} onFavorite={() => {}} />, document.body);
  });

  it('offers the details', () => {
    expect(trigger().getAttribute('aria-label')).toContain('About');
    expect(document.querySelector('.part-about-panel')).toBeNull();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part library information when open', () => {
  beforeEach(async () => {
    render(library, document.body);
    await act(() => document.querySelector<HTMLButtonElement>('.part-about-trigger')!.click());
  });

  it('opens on its own surface and takes focus', () => {
    expect(document.querySelector('#part-about-overlay .part-about-panel')).not.toBeNull();
    expect(document.querySelector('.panel-body')?.hasAttribute('inert')).toBe(true);
    expect(document.activeElement?.getAttribute('aria-label')).toContain('Close');
    expect(document.querySelectorAll('#part-purpose-cushion')).toHaveLength(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Part library information after Escape', () => {
  const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });

  beforeEach(async () => {
    render(library, document.body);
    await act(() => document.querySelector<HTMLButtonElement>('.part-about-trigger')!.click());
    await act(() => {
      document.dispatchEvent(escape);
    });
  });

  it('closes and restores focus', () => {
    expect(document.querySelector('.part-about-panel')).toBeNull();
    expect(document.querySelector('.panel-body')?.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
