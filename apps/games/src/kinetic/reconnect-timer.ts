export function retryDelay(attempt: number, random = Math.random()): number {
  const ceiling = Math.min(10000, 700 * 2 ** Math.min(attempt, 4));
  return Math.round(ceiling * (0.75 + 0.25 * random));
}

export class ReconnectTimer {
  private timer?: ReturnType<typeof setTimeout>;

  schedule(attempt: number, callback: () => void): boolean {
    if (this.timer !== undefined) return false;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      callback();
    }, retryDelay(attempt));
    return true;
  }

  cancel() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}
