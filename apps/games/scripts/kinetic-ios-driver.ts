/** What the phone scenario needs from a device. The device decides how a touch point maps to its screen. */
export type Device = {
  read<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<Awaited<T>>;
  open(url: string): Promise<void>;
  touch(points: { x: number; y: number }[], holdMs?: number): Promise<void>;
  rotate(landscape: boolean): Promise<void>;
  leaveAndReturn(): Promise<void>;
  keyboardShown(): Promise<boolean>;
  type(text: string): Promise<void>;
  shot(name: string): Promise<void>;
  close(): Promise<void>;
};
