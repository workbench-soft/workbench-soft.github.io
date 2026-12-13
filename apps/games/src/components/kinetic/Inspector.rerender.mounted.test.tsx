// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Inspector } from './Inspector.tsx';

let mount: Element | null;
const groups = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('.inspector-group'));
afterEach(() => render(null, document.body));

describe('Compact inspector groups opened before a rerender (simple=false)', () => {
  beforeEach(() => {
    render(<Inspector simple={false} />, document.body);
    mount = document.querySelector('#connection-panel');
    document.querySelectorAll<HTMLDetailsElement>('.inspector-group')[1].open = true;
    document.querySelectorAll<HTMLDetailsElement>('.inspector-group')[2].open = true;
    render(<Inspector simple={false} />, document.body);
  });

  it('keeps opened groups and mounted panels across a rerender', () => {
    expect(groups()[0].open).toBe(true);
    expect(groups()[1].open).toBe(true);
    expect(groups()[2].open).toBe(true);
    expect(document.querySelector('#connection-panel')).toBe(mount);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Compact inspector groups opened before a rerender (simple=true)', () => {
  beforeEach(() => {
    render(<Inspector simple={true} />, document.body);
    mount = document.querySelector('#connection-panel');
    document.querySelectorAll<HTMLDetailsElement>('.inspector-group')[1].open = true;
    document.querySelectorAll<HTMLDetailsElement>('.inspector-group')[2].open = true;
    render(<Inspector simple={true} />, document.body);
  });

  it('keeps opened groups and mounted panels across a rerender', () => {
    expect(groups()[0].open).toBe(true);
    expect(groups()[1].open).toBe(true);
    expect(groups()[2].open).toBe(true);
    expect(document.querySelector('#connection-panel')).toBe(mount);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
