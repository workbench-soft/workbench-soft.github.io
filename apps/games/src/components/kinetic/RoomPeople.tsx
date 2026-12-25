import { RoomDelete } from './RoomDelete.tsx';
import { RoomPendingInvitations } from './RoomPendingInvitations.tsx';
import { RoomRoster } from './RoomRoster.tsx';

/** What an owner manages after the invitation form. It loads apart, since most visits never open it. */
export const RoomPeople = ({ room }: { room: string }) => (
  <>
    <RoomPendingInvitations room={room} />
    <RoomRoster room={room} />
    <RoomDelete room={room} onDeleted={() => location.assign('/games/kinetic/')} />
  </>
);
