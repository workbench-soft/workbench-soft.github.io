export type CreditSyncStatus = 'syncing' | 'retrying' | 'unavailable' | undefined;
const RETRY_DELAYS = [1000, 2000, 4000, 8000] as const;

// Fetch the authoritative room ledger again rather than replaying individual awards.
export class CreditSync {
  private active = false;
  private pending = false;
  private retries = 0;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly refresh: () => Promise<boolean>,
    private readonly available: () => boolean,
    private readonly status: (status: CreditSyncStatus) => void,
  ) {}

  request() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.retries = 0;
    if (this.active) {
      this.pending = true;
      return;
    }
    void this.attempt();
  }

  private async attempt() {
    if (!this.available()) {
      this.status('unavailable');
      return;
    }
    this.active = true;
    this.status('syncing');
    let ok = false;
    try {
      ok = await this.refresh();
    } catch {
      // Keep the authoritative ledger intact; retry only the device delivery.
    }
    this.active = false;
    if (this.pending) {
      this.pending = false;
      void this.attempt();
      return;
    }
    if (ok) {
      this.status(undefined);
      return;
    }
    const delay = RETRY_DELAYS[this.retries];
    if (delay === undefined || !this.available()) {
      this.status('unavailable');
      return;
    }
    this.retries++;
    this.status('retrying');
    this.timer = setTimeout(() => {
      this.timer = undefined;
      void this.attempt();
    }, delay);
  }
}
