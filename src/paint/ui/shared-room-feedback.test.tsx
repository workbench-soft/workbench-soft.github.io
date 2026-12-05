import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { sharedRoomErrorMessage } from '../collaboration/shared-room-errors';
import { SharedRoomActionError, SharedRoomFeedback } from './SharedRoomFeedback';
import { renderDocument } from '../accessibility-fixture';

describe('shared-room feedback', () => {
  it('is accessible', async () => {
    const document = renderDocument(
      renderToStaticMarkup(
        <SharedRoomFeedback error="network">
          <SharedRoomActionError error="An invitation could not be copied." />
        </SharedRoomFeedback>,
      ),
    );
    await expect(document.body).toBeAccessible();
  });

  it('announces the same coordinator and action error once', () => {
    const output = renderToStaticMarkup(
      <SharedRoomFeedback error="network">
        <SharedRoomActionError error={sharedRoomErrorMessage('network')} />
      </SharedRoomFeedback>,
    );
    expect(output.match(/role="alert"/g)).toHaveLength(1);
    expect(output).toContain(sharedRoomErrorMessage('network'));
  });
  it('preserves a distinct action error and renders local actions without a coordinator error', () => {
    const local = <SharedRoomActionError error="An invitation could not be copied." />;
    const output = renderToStaticMarkup(<SharedRoomFeedback error="storage">{local}</SharedRoomFeedback>);
    expect(output.match(/role="alert"/g)).toHaveLength(2);
    expect(renderToStaticMarkup(local)).toContain('An invitation could not be copied.');
  });
  it('renders no empty live region', () => {
    expect(
      renderToStaticMarkup(
        <SharedRoomFeedback>
          <SharedRoomActionError error="" />
        </SharedRoomFeedback>,
      ),
    ).toBe('');
  });
});
