// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import { WorkbenchTools } from './WorkbenchTools.tsx';

const model: ToolbarModel = {
  select: true,
  pan: false,
  link: false,
  orbit: false,
  quality: 'auto',
  outside: 0,
  canFitSelection: false,
  canLink: false,
};

afterEach(() => render(null, document.body));

const action = vi.fn<(action: ViewAction) => void>();
const fit = () => document.querySelector<HTMLButtonElement>('#zoom-reset')!;

describe('English view controls for en-US', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="en-US" />, document.body);
  });

  it('keeps the English controls for en-US', () => {
    expect(fit().querySelector('.control-label')?.textContent).toBe('Fit all');
    expect(fit().querySelector('.control-name')?.textContent).toBe('Fit all — show entire mechanism');
    expect(fit().lang).toBe('en');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('English view controls for pt-BR', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="pt-BR" />, document.body);
  });

  it('keeps the English controls for pt-BR', () => {
    expect(fit().querySelector('.control-label')?.textContent).toBe('Fit all');
    expect(fit().querySelector('.control-name')?.textContent).toBe('Fit all — show entire mechanism');
    expect(fit().lang).toBe('en');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('French view controls', () => {
  beforeEach(() => {
    render(<WorkbenchTools model={model} onAction={action} locale="fr-FR" />, document.body);
  });

  it('localizes French view controls', () => {
    expect(fit().querySelector('.control-label')?.textContent).toBe('Tout voir');
    expect(fit().lang).toBe('fr');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
