import { useId } from 'react';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedIdentityFields } from './SharedIdentityFields';
import { SharedUploadPreview } from './SharedUploadPreview';
import { useShareProject } from './use-share-project';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';

export function ShareProjectForm({
  port,
  busy,
  close,
}: {
  port: SharedRoomControlsPort;
  busy: boolean;
  close: () => void;
}) {
  const state = useShareProject(port, close);
  const consentDescription = useId();
  const pending = state.busy || busy;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void state.submit();
      }}
      aria-busy={pending}
    >
      <SharedUploadPreview preview={state.preview} loading={state.busy} />
      <Button variant="secondary" type="button" disabled={pending} onClick={() => void state.refresh()}>
        Refresh preview
      </Button>
      <label>
        Shared project name
        <input
          type="text"
          value={state.name}
          onChange={(event) => state.setName(event.currentTarget.value)}
          maxLength={120}
          required
          disabled={pending}
        />
      </label>
      <SharedIdentityFields value={state.identity} change={state.setIdentity} disabled={pending} />
      <p id={consentDescription} className="guide">
        The complete project will be uploaded to the Paint collaboration service: all layers, editable text, object
        metadata and retained original images, including pixels outside the canvas.{' '}
        {Boolean(state.preview?.adjustments) &&
          'Editable colour adjustments and their selection masks are included, without baking them into the original pixels. '}
        People you invite can access and export this content. Your previous local project is kept for your return.
      </p>
      <label className="check shared-consent">
        <input
          type="checkbox"
          checked={state.consent}
          onChange={(event) => state.setConsent(event.currentTarget.checked)}
          aria-describedby={consentDescription}
          disabled={pending || !state.preview || Boolean(state.preview.reason)}
        />
        I agree to upload this artwork and create a shared project.
      </label>
      <SharedRoomActionError error={state.error} />
      {busy && <p role="status">Creating shared project…</p>}
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={close}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={pending || !state.canCreate}>
          Upload and create
        </Button>
      </div>
    </form>
  );
}
