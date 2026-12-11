import type { EditorState } from './state.ts';

export type PartRenderContext = Pick<
  EditorState,
  'g' | 'orbit' | 'yaw' | 'pitch' | 'roll' | 'scale' | 'selected' | 'selectedIds' | 'firstLink' | 'signals'
>;
export type ConnectionRenderContext = Pick<
  EditorState,
  'g' | 'scale' | 'design' | 'current' | 'selected' | 'signals' | 'phase'
>;
