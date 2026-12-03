import type { EditorState } from './state.ts';

export function toolbarModel(
  s: Pick<EditorState, 'tool' | 'placement' | 'orbit' | 'connected' | 'running' | 'member'>,
) {
  return {
    select: s.tool === 'select' && !s.placement,
    pan: s.tool === 'pan' && !s.placement,
    link: s.tool === 'link' && !s.placement,
    orbit: s.orbit,
    canLink: s.connected && !s.running && s.member?.role !== 'viewer',
  };
}

export type ToolbarModel = ReturnType<typeof toolbarModel>;
export type ViewAction = 'select' | 'pan' | 'orbit' | 'zoom-in' | 'zoom-out' | 'zoom-reset';
