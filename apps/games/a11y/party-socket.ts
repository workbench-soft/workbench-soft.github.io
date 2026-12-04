import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import type { WebSocketRoute } from 'playwright';
import { CLOSE_CODES } from '../src/shared/protocol.ts';
import { clientMessage } from './messages.ts';
import type { PartyRoom } from './party-room.ts';

export function connectPartySocket(party: PartyRoom, socket: WebSocketRoute) {
  let id: string | undefined;
  let closed = false;
  socket.onClose(() => {
    closed = true;
    if (id) {
      party.sockets.delete(id);
      party.room.disconnect(id, party.clock());
    }
  });
  socket.onMessage((raw) => {
    try {
      assert.equal(typeof raw, 'string');
      if (raw === 'ping') {
        socket.send('pong');
        return;
      }
      const message = clientMessage(JSON.parse(String(raw)));
      if (message.t === 'hello') {
        assert.equal(id, undefined, 'Only one hello per socket');
        id = createHash('sha256')
          .update('workbench-games:' + message.token)
          .digest('hex')
          .slice(0, 18);
        assert.ok(!party.sockets.has(id), 'Fixture peers own independent identities');
        party.sockets.set(id, socket);
        party.joinWhenReady(() => {
          if (closed) return;
          if (party.reject) {
            socket.send(JSON.stringify({ t: 'error', key: party.reject }));
            socket.close({ code: CLOSE_CODES[party.reject], reason: party.reject });
          } else party.room.connect(id!, message.name, message.color, message.lang, party.clock(), message.avatar);
        });
      } else {
        assert.ok(id && party.room.players.has(id), 'A joined player must send the command');
        party.room.message(id, message, party.clock());
      }
    } catch (error) {
      party.errors.push(String(error));
      socket.close({ code: 1008, reason: 'Invalid fixture operation' });
    }
  });
}
