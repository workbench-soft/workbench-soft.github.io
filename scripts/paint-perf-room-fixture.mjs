import { randomBytes, randomUUID } from 'node:crypto';
import { b64, inviteMember, socket, startService, successful, Y } from '../apps/paint/test/helpers.mjs';
import { document, layer, reserveV2 } from '../apps/paint/test/v2-helpers.mjs';

export const size = { width: 1600, height: 1000 };

// One owner and the invited editors, each with a real socket to the Worker on this machine.
export async function openRoom(editors) {
  const service = await startService();
  try {
    const f = await reserveV2(service);
    const layerId = randomBytes(16).toString('hex');
    const doc = document(1, size.width, size.height, [layer(layerId, f.data.member.id)]);
    const initialize = { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) };
    await successful(
      await service.request(f.path + '/initialize', { method: 'POST', token: f.ownerToken, json: initialize }),
    );
    const members = [{ token: f.ownerToken, id: f.data.member.id }];
    for (let index = 0; index < editors; index++) {
      const { token, member } = await inviteMember(service, f);
      members.push({ token, id: member.id });
    }
    const peers = [];
    // A Worker restart drops each socket, so the replay measurement connects again.
    const reconnect = async () => {
      for (const peer of peers.splice(0)) peer.close();
      for (const member of members) peers.push(await connect(service, f, member));
    };
    await reconnect();
    return { service, f, doc, layerId, members, peers, reconnect, close: () => closeRoom(service, peers) };
  } catch (error) {
    await service.close();
    throw error;
  }
}

async function connect(service, f, member) {
  const peer = await socket(service, f, member.token);
  await peer.wait((message) => message.type === 'state');
  peer.id = member.id;
  peer.received = [];
  peer.ws.on('message', (data) => {
    const at = performance.now();
    peer.received.push({ at, bytes: data.length, message: JSON.parse(String(data)) });
  });
  return peer;
}

async function closeRoom(service, peers) {
  for (const peer of peers) peer.close();
  await service.close();
}
