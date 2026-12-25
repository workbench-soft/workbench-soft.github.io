import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderDocument } from '../../test/accessibility';
import { sharedRoomErrorMessage } from '../collaboration/shared-room-errors';
import { SharedRoomActionError, SharedRoomFeedback } from './SharedRoomFeedback';

describe('shared-room feedback with one repeated error', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRoomFeedback error="network">
        <SharedRoomActionError error={sharedRoomErrorMessage('network')} />
      </SharedRoomFeedback>,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('announces the same coordinator and action error once', () => {
    expect(html.match(/role="alert"/g)).toHaveLength(1);
    expect(html).toContain(sharedRoomErrorMessage('network'));
  });
});

describe('shared-room feedback with a distinct action error', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(
      <SharedRoomFeedback error="storage">
        <SharedRoomActionError error="An invitation could not be copied." />
      </SharedRoomFeedback>,
    );
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('preserves both errors', () => {
    expect(html.match(/role="alert"/g)).toHaveLength(2);
    expect(html).toContain('An invitation could not be copied.');
  });
});

describe('shared-room action error alone', () => {
  let body: HTMLElement;
  let html: string;
  beforeEach(() => {
    html = renderToStaticMarkup(<SharedRoomActionError error="An invitation could not be copied." />);
    body = renderDocument(html).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('renders without a coordinator error', () => {
    expect(html).toContain('An invitation could not be copied.');
  });
});

describe('shared-room feedback without an error', () => {
  let body: HTMLElement;
  beforeEach(() => {
    const feedback = (
      <SharedRoomFeedback>
        <SharedRoomActionError error="" />
      </SharedRoomFeedback>
    );
    body = renderDocument(
      renderToStaticMarkup(
        <section>
          <h2>Shared room</h2>
          {feedback}
        </section>,
      ),
    ).body;
  });
  it('is accessible', async () => {
    await expect(body).toBeAccessible();
  });
  it('renders no empty live region', () => {
    expect(body.querySelector('section')?.innerHTML).toBe('<h2>Shared room</h2>');
  });
});
