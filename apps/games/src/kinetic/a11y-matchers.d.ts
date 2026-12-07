import 'vitest';

declare module 'vitest' {
  interface Assertion<T = any> {
    toBeAccessible(): Promise<void>;
  }
}
