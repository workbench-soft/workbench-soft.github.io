import type { ComponentChildren, RefObject } from 'preact';
import { createPortal } from 'preact/compat';
import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { PartIcon } from './PartIcon.tsx';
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
    const siblings =
      library && host?.id === 'part-about-overlay'
        ? Array.from(library.children).filter((el) => el !== host && !el.hasAttribute('inert'))
        : [];
    for (const sibling of siblings) sibling.setAttribute('inert', '');
    close.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || library?.hidden) return;
      const active = document.activeElement;
      if (!node.contains(active) && !library?.contains(active) && active !== document.body) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };
    const observer = library
      ? new MutationObserver(() => {
          if (library.hidden) onClose();
        })
      : undefined;
    if (library && observer) observer.observe(library, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('keydown', escape, true);
    return () => {
      const returnFocus = node.contains(document.activeElement) || document.activeElement === document.body;
      observer?.disconnect();
      document.removeEventListener('keydown', escape, true);
      for (const sibling of siblings) sibling.removeAttribute('inert');
      if (returnFocus && opener?.isConnected && !library?.hidden) {
        const target = opener.closest('[hidden]') ? library?.querySelector<HTMLElement>('#parts-search') : opener;
        target?.focus({ preventScroll: true });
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
  return host ? createPortal(content, host) : content;
}
