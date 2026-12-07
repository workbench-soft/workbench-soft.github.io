// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'preact';
import { TutorialGuide } from './TutorialGuide.tsx';
import { tutorialAt } from '../../kinetic/tutorial-test-fixtures.ts';
import { tutorialCopy } from '../../kinetic/tutorial-copy.ts';

const record = tutorialAt(0);
const copy = tutorialCopy('en');
afterEach(() => render(null, document.body));

describe('Tutorial guide first step', () => {
  beforeEach(() => {
    render(
      <TutorialGuide
        record={record}
        copy={copy}
        saved={true}
        status=""
        canLeave={false}
        onNext={() => {}}
        onSkip={() => {}}
        onStop={() => {}}
        onShow={() => {}}
        onReturn={() => {}}
      />,
      document.body,
    );
  });
  it('announces the lesson and keyboard actions', () => {
    expect(document.getElementById('tutorial-step-title')?.textContent).toBeTruthy();
    expect(document.getElementById('tutorial-next')?.hasAttribute('disabled')).toBe(true);
  });
  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
