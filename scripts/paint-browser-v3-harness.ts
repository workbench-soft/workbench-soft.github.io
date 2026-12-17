import { connectRoomV3Editor } from '../src/paint/collaboration/room-v3-editor-connection';
import { browserV3Service, type FixtureOptions } from './paint-browser-v3-service';
import { readDocumentV3 } from '../src/paint/collaboration/document-v3-read';

class FixtureSocket extends EventTarget {
  readyState: 0 | 1 | 2 | 3 = 0;
  bufferedAmount = 0;
  protocol = 'paint.v3';
  close() {
    this.readyState = 3;
  }
  send() {
    throw new Error('Unexpected socket write');
  }
  receive(value: unknown) {
    if (this.readyState === 1) this.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(value) }));
  }
}
export async function attach(options?: FixtureOptions) {
  let socket: FixtureSocket | undefined;
  const service = await browserV3Service((message) => socket?.receive(message), options);
  const connection = await connectRoomV3Editor({
    target: document,
    credential: service.credential,
    memberId: service.member.id,
    epoch: 1,
    consent: true,
    assertActive: () => {},
    fetch: service.fetch,
    onError: (error) => {
      console.error(error);
    },
    websocket(_url, protocols) {
      if (protocols[0] !== 'paint.v3') throw new Error('Wrong protocol');
      const current = (socket = new FixtureSocket());
      queueMicrotask(() => {
        current.readyState = 1;
        current.dispatchEvent(new Event('open'));
        current.receive(service.state());
      });
      return current;
    },
  });
  return {
    snapshot() {
      const data = readDocumentV3(service.doc);
      return {
        status: connection.session.status(),
        correction: data.correction,
        commits: service.requests.length,
        rasterOperations: data.raster.operations.length,
      };
    },
    pause: service.pause,
    resume: service.resume,
    peerRaster: service.peerRaster,
    async leave() {
      service.resume();
      await connection.leave();
      service.doc.destroy();
    },
  };
}
