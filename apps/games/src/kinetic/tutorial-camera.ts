import type { TutorialSession } from './tutorial-session.ts';
import { tutorialCommitted } from './tutorial-observation.ts';
import { fit } from './viewport.ts';

export function bindTutorialCamera(session: TutorialSession, fresh: boolean) {
  const s = session.editor;
  let pending = fresh && session.active && session.record?.index === 0;
  const resize = new ResizeObserver(() => update());
  const dispose = () => {
    pending = false;
    resize.disconnect();
  };
  const update = () => {
    if (!pending) return;
    if (!session.active || session.record?.index !== 0 || session.record.room !== s.room) return dispose();
    if (!tutorialCommitted(s) || s.width <= 1 || s.height <= 1) return;
    if (
      s.current.get('tutorial-switch')?.kind !== 'manualSwitch' ||
      s.current.get('tutorial-motor')?.kind !== 'switchedWheel'
    )
      return;
    pending = false;
    resize.disconnect();
    fit(s);
  };
  if (pending) resize.observe(s.board);
  return { update, dispose };
}
