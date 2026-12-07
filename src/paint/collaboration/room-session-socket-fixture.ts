import { vi } from 'vitest';

export function deferred<T = void>() {
  let resolve!: (value: T | PromiseLike<T>) => void, reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
export class TestRoomSocket extends EventTarget {
  readyState: 0 | 1 | 2 | 3 = 0;
  bufferedAmount = 0;
  protocol = 'paint.v1';
  sent: Record<string, unknown>[] = [];
  close = vi.fn(() => {
    this.readyState = 3;
  });
  send(raw: string) {
    if (this.readyState !== 1) throw new Error('Socket is closed');
    this.sent.push(JSON.parse(raw));
  }
  open() {
    this.readyState = 1;
    this.dispatchEvent(new Event('open'));
  }
  receive(value: unknown) {
    this.dispatchEvent(
      new MessageEvent('message', { data: typeof value === 'string' ? value : JSON.stringify(value) }),
    );
  }
  remoteClose(code = 1006) {
    this.readyState = 3;
    this.dispatchEvent(Object.assign(new Event('close'), { code }));
  }
  commits() {
    return this.sent.filter((value) => value.type === 'commit');
  }
}
export const ack = (id: string, revision: number) => ({ v: 1, type: 'ack', id, revision, durable: true });
