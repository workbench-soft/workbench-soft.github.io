import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { MachineProfile as LiveProfile } from './machine-profile-object.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';

// Local acceptance entrypoint only; the shipped Worker never imports it.
export { default, MachineRoom, RoomObject } from './index.ts';

export class MachineProfile extends LiveProfile {
  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === PROFILE_INTERNAL_ORIGIN && url.pathname === '/credit' && request.method === 'POST') {
      const ledger = decodeVerifiedCredits(await request.clone().json());
      const committed = await super.fetch(request);
      if (committed.status === 204 && ledger.completed.length) {
        console.info('KINETIC_TEST_EARNED_CREDIT_ACK_LOST');
        return new Response(null, { status: 503 });
      }
      return committed;
    }
    return super.fetch(request);
  }
}
