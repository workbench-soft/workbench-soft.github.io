import { sharedExpiry } from '../collaboration/shared-room-input';
import type { SharedRoomControlsPort } from '../collaboration/shared-room-types';
import { SharedInviteLink } from './SharedInviteLink';
import { SharedRevokeButton } from './SharedRevokeButton';
import { useSharedInvites } from './use-shared-invites';
import { SharedRoomActionError } from './SharedRoomFeedback';
import { Button } from '@workbench-soft/web-ui/button';
import { translate } from './translate';
import { fill, uiText } from './ui-text';

export function SharedInviteManager({ port, busy }: { port: SharedRoomControlsPort; busy: boolean }) {
  const state = useSharedInvites(port);
  const pending = busy || state.busy;
  const { people } = uiText();
  return (
    <section aria-label={people.invites} aria-busy={pending}>
      <h3>{people.invite}</h3>
      <p className="guide">{people.inviteHelp}</p>
      <label>
        {people.lasts}
        <select
          value={state.expiry}
          disabled={pending}
          onChange={(event) => state.setExpiry(Number(event.currentTarget.value))}
        >
          <option value={3600}>{people.hour}</option>
          <option value={86400}>{people.day}</option>
          <option value={604800}>{people.week}</option>
        </select>
      </label>
      <div className="shared-project-actions">
        <Button variant="secondary" type="button" disabled={pending} onClick={() => void state.create('editor')}>
          {people.createEditor}
        </Button>
        <Button variant="secondary" type="button" disabled={pending} onClick={() => void state.create('viewer')}>
          {people.createViewer}
        </Button>
      </div>
      {state.created && <SharedInviteLink key={state.created.id} invite={state.created} />}
      <h3>{people.unused}</h3>
      <Button
        variant="secondary"
        type="button"
        data-shared-list-focus=""
        disabled={pending}
        onClick={() => void state.refresh()}
      >
        {people.refreshInvites}
      </Button>
      {state.invites?.length === 0 && <p>{people.noInvites}</p>}
      {!state.invites && !state.error && <p role="status">{people.loadingInvites}</p>}
      <ul className="shared-room-list">
        {state.invites?.map((invite) => (
          <li key={invite.id}>
            <p>
              <strong>{invite.role === 'editor' ? people.editor : people.viewer}</strong> · {invite.id.slice(0, 8)}
            </p>
            <p className="guide">{fill(people.expires, translate(sharedExpiry(invite.expiresAt)).text)}</p>
            <SharedRevokeButton
              label={fill(invite.role === 'editor' ? people.revokeEditor : people.revokeViewer, invite.id.slice(0, 8))}
              confirm={people.revokeInvite}
              warning={people.revokeInviteHelp}
              disabled={pending}
              run={() => state.revoke(invite.id)}
            />
          </li>
        ))}
      </ul>
      <SharedRoomActionError error={state.error} />
    </section>
  );
}
