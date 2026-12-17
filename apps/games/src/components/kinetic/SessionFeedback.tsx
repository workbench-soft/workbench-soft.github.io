import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { connectedFeedback, type FeedbackState } from '../../kinetic/feedback-model.ts';
import { sessionPanelCopy } from './session-panel-copy.ts';

export function SessionFeedback({ status, people }: Pick<FeedbackState, 'status' | 'people'>) {
  return (
    <>
      <output id="status" data-connected={connectedFeedback(status)}>
        {status}
      </output>
      <span id="people">{people}</span>
    </>
  );
}

export function WorkbenchNotice({ notice }: Pick<FeedbackState, 'notice'>) {
  const output = useRef<HTMLOutputElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useLayoutEffect(() => {
    const node = output.current;
    if (!node) return;
    const measure = () => setScrollable(node.scrollHeight > node.clientHeight);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [notice]);
  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Focus enables native keyboard scrolling of bounded notices.
    <output ref={output} id="notice" data-scrollable={scrollable} tabIndex={0} aria-label={sessionPanelCopy().notice}>
      {notice}
    </output>
  );
}
