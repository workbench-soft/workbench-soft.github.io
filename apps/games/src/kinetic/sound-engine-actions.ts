type Action = 'resume' | 'suspend';

export class SoundContextActions {
  readonly pending = { resume: false, suspend: false };
  private disposed = false;

  constructor(
    private readonly context: AudioContext,
    private readonly complete: (action: Action) => void,
    private readonly failed: (action: Action) => void,
  ) {}

  run(action: Action) {
    if (this.disposed || this.pending[action]) return;
    this.pending[action] = true;
    const finish = (success: boolean) => {
      this.pending[action] = false;
      if (!this.disposed) (success ? this.complete : this.failed)(action);
    };
    try {
      void this.context[action]().then(
        () => finish(true),
        () => finish(false),
      );
    } catch {
      finish(false);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    try {
      void this.context.close().catch(() => {});
    } catch {
      /* Closing audio is best effort. */
    }
  }
}
