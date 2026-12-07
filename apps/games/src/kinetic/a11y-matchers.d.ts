import type { Assertion as VitestAssertion } from 'vitest';

declare module 'vitest' {
  interface Assertion<T = any> {
    toBeAccessible(this: VitestAssertion<T>): Promise<void>;
  }
}
