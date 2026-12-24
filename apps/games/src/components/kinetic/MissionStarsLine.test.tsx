// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MissionStarsLine } from './MissionStarsLine.tsx';

afterEach(() => render(null, document.body));

const partsRule = () => document.querySelectorAll('.mission-star-rules li')[2]?.textContent;

describe('Mission star rules for one part', () => {
  beforeEach(() => {
    render(<MissionStarsLine solved par={1} />, document.body);
  });

  it('names the part limit in the singular', () => {
    expect(partsRule()).toBe('☆ At most 1 placed part');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission star rules for several parts', () => {
  beforeEach(() => {
    render(<MissionStarsLine solved par={3} />, document.body);
  });

  it('names the part limit in the plural', () => {
    expect(partsRule()).toBe('☆ At most 3 placed parts');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
