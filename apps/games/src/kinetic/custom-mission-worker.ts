import { executeCustomMissionJob } from './custom-mission-worker-job.ts';
import type { CustomMissionReply } from './custom-mission-worker-protocol.ts';

// Each instance is dedicated to one bounded job and terminated by its caller.
self.addEventListener(
  'message',
  async (event: MessageEvent<unknown>) => {
    let reply: CustomMissionReply;
    try {
      reply = { type: 'result', result: await executeCustomMissionJob(event.data) };
    } catch (error) {
      reply = {
        type: 'error',
        message: (error instanceof Error ? error.message : 'Local mission verification failed.').slice(0, 400),
      };
    }
    self.postMessage(reply, { transfer: [] });
  },
  { once: true },
);
