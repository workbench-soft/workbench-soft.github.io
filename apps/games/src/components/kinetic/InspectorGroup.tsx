import type { ComponentChildren } from 'preact';

type Props = { id: string; title: string; lang: string; open: boolean; children: ComponentChildren };

export function InspectorGroup({ id, title, lang, open, children }: Props) {
  return (
    <details id={id} class="inspector-group" open={open}>
      <summary lang={lang}>{title}</summary>
      <div class="inspector-group-body">{children}</div>
    </details>
  );
}
