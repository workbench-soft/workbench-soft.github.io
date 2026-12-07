import { TestRoomSocket } from './room-session-socket-fixture';

export function checkpointSocket(state: () => unknown) {
  const socket = new TestRoomSocket();
  socket.protocol = 'paint.v3';
  queueMicrotask(() => {
    socket.open();
    socket.receive(state());
  });
  return socket;
}
