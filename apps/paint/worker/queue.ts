export class Queue {
  private tail: Promise<void> = Promise.resolve();
  run<T>(work: () => T | Promise<T>) {
    const next = this.tail.then(work);
    this.tail = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }
}
