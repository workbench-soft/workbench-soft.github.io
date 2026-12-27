type Controller = { load(): Promise<void>; disconnect(): void };
type Storage = { close(): void };
type Slot<T> = { controller?: T; storage?: Storage; failed: boolean; loading?: Promise<void> };

/** Each editor retries failed storage only when it next prepares an authenticated connection. */
export class OutboxRecovery<T extends Controller> {
  private readonly slots = new WeakMap<object, Slot<T>>();

  get(key: object) {
    return this.slots.get(key)?.controller;
  }

  failed(key: object) {
    return this.slots.get(key)?.failed ?? false;
  }

  async prepare<S extends Storage>(key: object, open: () => Promise<S>, create: (storage: S, failed: () => void) => T) {
    const previous = this.slots.get(key);
    if (previous?.loading) return previous.loading;
    if (previous && !previous.failed) return;

    previous?.controller?.disconnect();
    previous?.storage?.close();
    const slot: Slot<T> = { failed: false };
    this.slots.set(key, slot);
    slot.loading = Promise.resolve().then(async () => {
      const storage = await open();
      slot.storage = storage;
      slot.controller = create(storage, () => {
        slot.failed = true;
      });
      await slot.controller.load();
    });
    try {
      await slot.loading;
    } catch (error) {
      slot.failed = true;
      throw error;
    } finally {
      slot.loading = undefined;
    }
  }
}
