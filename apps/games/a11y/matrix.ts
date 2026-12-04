export type Matrix = { colorScheme: 'light' | 'dark'; width: number };
export const matrix: Matrix[] = [
  { colorScheme: 'light', width: 1280 },
  { colorScheme: 'dark', width: 1280 },
  { colorScheme: 'light', width: 390 },
  { colorScheme: 'dark', width: 390 },
];

declare module 'vitest' {
  interface ProvidedContext {
    matrix: Matrix;
    workerOrigin: string;
  }
  interface Matchers<R, T> {
    toBeAccessible(): Promise<void>;
  }
}
