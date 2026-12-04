import { toChildArray, type ComponentChildren, type VNode } from 'preact';

export function libraryElements(children: ComponentChildren): VNode<Record<string, unknown>>[] {
  return toChildArray(children).flatMap((child) => {
    if (!child || typeof child !== 'object' || !('props' in child)) return [];
    const node = child as VNode<Record<string, unknown>>;
    return [node, ...libraryElements(node.props.children as ComponentChildren)];
  });
}
