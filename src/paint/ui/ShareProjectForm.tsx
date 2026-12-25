import { useId } from 'react';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedIdentityFields } from './SharedIdentityFields';
import { SharedUploadPreview } from './SharedUploadPreview';
import { useShareProject } from './use-share-project';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { uiText } from './ui-text';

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
  const { room } = uiText();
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
        {room.refreshPreview}
      </Button>
      <label>
        {room.projectName}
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
        {room.upload} {Boolean(state.preview?.adjustments) && room.uploadCorrections + ' '}
        {room.uploadAccess}
      </p>
      <label className="check shared-consent">
        <input
          type="checkbox"
          checked={state.consent}
          onChange={(event) => state.setConsent(event.currentTarget.checked)}
          aria-describedby={consentDescription}
          disabled={pending || !state.preview || Boolean(state.preview.reason)}
        />
        {room.consent}
      </label>
      <SharedRoomActionError error={state.error} />
      {busy && <p role="status">{room.creating}</p>}
      <div className="dialog-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={close}>
          {room.cancel}
        </Button>
        <Button variant="primary" type="submit" disabled={pending || !state.canCreate}>
          {room.create}
        </Button>
      </div>
    </form>
  );
}
