import { callback } from './browser-callback.ts';
import { consent, startLogin } from './browser-consent.ts';
import { complete } from './complete.ts';
import { fail, failure, Failure, json } from './http.ts';
import { escape, page } from './page.ts';
import { poll } from './poll.ts';
import { promote } from './promote.ts';
import { pendingPoll } from './pending-poll.ts';
import type { Env, Session, Storage } from './types.ts';
export class EnrollmentSession {
  private readonly storage: Storage;
  private readonly env: Env;
  private tail: Promise<unknown> = Promise.resolve();
  constructor(ctx: DurableObjectState, env: Env) {
    this.storage = ctx.storage;
    this.env = env;
  }
  async fetch(request: Request): Promise<Response> {
    try {
      const pending = await pendingPoll(request, this.storage);
      if (pending) return pending;
    } catch (error) {
      return failure(error);
    }
    const next = this.tail.then(() => this.dispatch(request));
    this.tail = next.catch(() => undefined);
    return next.catch((error: unknown) => {
      const path = new URL(request.url).pathname;
      if (path.startsWith('/authorize/') || path === '/oauth/callback') {
        return page(
          'Unable to connect',
          `<p>${escape(
            error instanceof Failure
              ? error.message
              : 'Enrollment is temporarily unavailable. Return to the installer and try again.',
          )}</p>`,
          error instanceof Failure ? error.status : 503,
        );
      }
      return failure(error);
    });
  }
  private async dispatch(request: Request): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === '/initialize' && request.method === 'POST') {
      if (await this.storage.get('session')) fail(409, 'Enrollment already exists.');
      const session = await request.json<Session>();
      await this.storage.put('session', session);
      await this.storage.setAlarm(session.expiresAt);
      return json({ created: true }, 201);
    }
    if (path.endsWith('/promote') && request.method === 'POST') {
      return promote(request, this.env, this.storage);
    }
    const session = await this.storage.get<Session>('session');
    if (!session) fail(404, 'Enrollment not found. Run the installer again.');
    if (session.expiresAt <= Date.now()) {
      await this.storage.deleteAll();
      fail(410, 'Enrollment expired. Run the installer again.');
    }
    if (path === `/authorize/${session.id}`) {
      if (request.method === 'GET') return consent(request, session, this.storage);
      if (request.method === 'POST') return startLogin(request, this.env, session, this.storage);
    }
    if (path === '/oauth/callback' && request.method === 'GET')
      return callback(request, this.env, session, this.storage);
    if (path === `/v1/enrollments/${session.id}` && request.method === 'GET')
      return poll(request, session, this.storage);
    if (path === `/v1/enrollments/${session.id}/complete` && request.method === 'POST') {
      return complete(request, this.env, session, this.storage);
    }
    fail(404, 'Not found.');
  }
  alarm(): Promise<void> {
    const next = this.tail.then(async () => {
      const session = await this.storage.get<Session>('session');
      if (session && session.expiresAt > Date.now()) await this.storage.setAlarm(session.expiresAt);
      else if (await this.storage.get('promotion')) await this.storage.delete('session');
      else await this.storage.deleteAll();
    });
    this.tail = next.catch(() => undefined);
    return next;
  }
}
