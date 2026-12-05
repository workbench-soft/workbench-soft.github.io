import type { Kind } from './machine.ts';
import type { Authored } from './machine-puzzle-builder.ts';

export type V2Channel = 'signal' | 'gear' | 'belt' | 'contact' | 'field';
export type V2Node = Readonly<{
  id: string;
  fragment: string;
  kind: Kind;
  settings?: Record<string, number | boolean>;
}>;
export type V2Edge = Readonly<{
  from: string;
  to: string;
  channel: V2Channel;
  sourcePort?: 'signal-out' | 'axle';
  targetPort?: 'signal-in' | 'set' | 'reset' | 'axle';
  fragment?: string;
}>;
export type V2Metadata = Readonly<{
  namespace: 'v2';
  generatorVersion: 2;
  seed: number;
  difficulty: string;
  objectivePattern: string;
  fragments: readonly string[];
  concepts: readonly string[];
  families: readonly string[];
  fingerprint: string;
  graph: Readonly<{ nodes: readonly V2Node[]; edges: readonly V2Edge[] }>;
  fallback: boolean;
  attempts: number;
}>;
export type V2Puzzle = Authored & { metadata: V2Metadata };
