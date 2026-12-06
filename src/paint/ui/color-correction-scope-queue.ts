import type { ScopeResult, ScopeView } from './color-correction-scope-job';
import { createLatestColorQueue } from './color-correction-worker-queue';

export const createLatestScopeQueue = createLatestColorQueue<ScopeView, ScopeResult>;
