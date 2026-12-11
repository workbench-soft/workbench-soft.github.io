// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
import { MissionStarsLine } from './MissionStarsLine.tsx';
import { countText } from '../../kinetic/i18n/count-text.ts';
import { resultCopy } from '../../kinetic/result-copy.ts';

afterEach(() => render(null, document.body));

const partsRule = () => document.querySelectorAll('.mission-star-rules li')[2]?.textContent?.trim();

describe('Mission star rules', () => {
  it('names the part limit in the singular for one part and the plural for more', () => {
    render(<MissionStarsLine solved par={1} />, document.body);
    expect(partsRule()).toBe('☆ At most 1 placed part');
    render(<MissionStarsLine solved par={3} />, document.body);
    expect(partsRule()).toBe('☆ At most 3 placed parts');
  });

  it('uses the Russian singular, few and many forms', () => {
    const text = resultCopy('ru').starParts;
    expect([1, 2, 5].map((n) => countText('ru', text, n))).toEqual([
      'Не больше 1 поставленной детали',
      'Не больше 2 поставленных деталей',
      'Не больше 5 поставленных деталей',
    ]);
  });
});
