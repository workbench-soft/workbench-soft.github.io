import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';

export function disableScene(s: EditorState) {
  s.sceneUnavailable = true;
  s.scene?.dispose();
  s.scene = null;
  updateFeedback('notice', '3D acceleration unavailable. Using compatible orbit view.');
  s.invalidate();
}
export async function enableScene(s: EditorState) {
  if (s.scene || s.scenePending || s.sceneUnavailable) return;
  s.scenePending = true;
  try {
    const { WorkshopScene } = await import('./scene.ts');
    s.scene = new WorkshopScene(s.board.parentElement!, () => disableScene(s), s.quality);
    s.scene.setVisible(s.orbit);
  } catch {
    disableScene(s);
  } finally {
    s.scenePending = false;
    s.invalidate();
  }
}
