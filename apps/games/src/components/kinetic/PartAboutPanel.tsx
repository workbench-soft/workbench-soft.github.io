import type { ComponentChildren, RefObject } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { restorePanelFocus } from '../../kinetic/panel-focus.ts';
import { partName } from '../../kinetic/part-name.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { PartIcon } from './PartIcon.tsx';
import { Portal } from './Portal.tsx';
import { partsPanelCopy } from './parts-panel-copy.ts';

type Props = {
  kind: Kind;
  trigger: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  children: ComponentChildren;
};

/** A separate, bounded reading surface; never expands a cell in the parts grid. */
export function PartAboutPanel({ kind, trigger, onClose, children }: Props) {
  const t = partsPanelCopy();
  const name = partName(kind);
  const panel = useRef<HTMLElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const node = panel.current;
    const opener = trigger.current;
    if (!node) return;
    const library = node.closest<HTMLElement>('#library-panel');
    const host = node.parentElement;
    const inerted: HTMLElement[] = [];
    if (library && host?.id === 'part-about-overlay') {
      for (let branch: HTMLElement | null = host; branch && branch !== library; branch = branch.parentElement) {
        const parent: HTMLElement | null = branch.parentElement;
        if (!parent) break;
        for (const sibling of parent.children) {
          if (sibling === branch || sibling.hasAttribute('inert')) continue;
          sibling.setAttribute('inert', '');
          inerted.push(sibling as HTMLElement);
        }
      }
    }
    close.current?.focus({ preventScroll: true });
    let restoreFocus = false;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      restoreFocus = true;
      onClose();
    };
    const observer = library
      ? new MutationObserver(() => {
          if (library.hidden) onClose();
        })
      : undefined;
    if (library && observer) observer.observe(library, { attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('keydown', escape, true);
    return () => {
      const returnFocus =
        restoreFocus || node.contains(document.activeElement) || document.activeElement === document.body;
      observer?.disconnect();
      window.removeEventListener('keydown', escape, true);
      for (const sibling of inerted) sibling.removeAttribute('inert');
      if (returnFocus && opener?.isConnected && !library?.hidden) {
        const target = opener.closest('[hidden]') ? library?.querySelector<HTMLElement>('#parts-search') : opener;
        if (target) restorePanelFocus(target);
      }
    };
  }, [onClose, trigger]);
  const content = (
    <section
      ref={panel}
      class="part-about-panel"
      id={'part-about-' + kind}
      aria-labelledby={'part-about-title-' + kind}
      lang={t.lang}
    >
      <header class="part-about-header">
        <PartIcon kind={kind} />
        <h2 id={'part-about-title-' + kind}>{name}</h2>
        <button ref={close} type="button" aria-label={fill(t.closeNamed, { name })} title={t.close} onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div class="part-about-scroll">
        <div class="part-about-content">{children}</div>
      </div>
    </section>
  );
  const host = typeof document === 'undefined' ? null : document.getElementById('part-about-overlay');
  return host ? <Portal host={host}>{content}</Portal> : content;
}
