export type AccessibilityAudit = Promise<void>;

declare module 'vitest' {
  interface Assertion<T = any> {
    toBeAccessible(): AccessibilityAudit;
  }
}
