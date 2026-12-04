import { expect } from 'vitest';
import { gameMatchers } from './scanner.ts';

expect.extend(gameMatchers());
