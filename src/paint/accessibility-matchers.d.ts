import 'vitest';

declare module 'vitest' {
  interface Matchers<R, T> {
    toBeAccessible(): Promise<void>;
  }
}
