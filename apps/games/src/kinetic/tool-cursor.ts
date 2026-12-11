import type { EditorState } from './state.ts';

type ToolState = Pick<EditorState, 'tool' | 'heldTool' | 'turning' | 'pan' | 'board' | 'placement'>;

export function pointerTool(s: Pick<ToolState, 'tool'> & Partial<Pick<ToolState, 'heldTool'>>) {
  return s.heldTool === 'swap' ? (s.tool === 'pan' ? 'select' : 'pan') : s.tool;
}

export function updateToolCursor(s: ToolState) {
  if (!s.board.dataset) return;
  const tool = pointerTool(s);
  const cursor =
    s.turning || s.heldTool === 'orbit'
      ? 'orbit'
      : s.pan
        ? 'panning'
        : tool === 'select' && s.placement
          ? 'place'
          : tool;
  if (s.board.dataset.tool !== cursor) s.board.dataset.tool = cursor;
}
