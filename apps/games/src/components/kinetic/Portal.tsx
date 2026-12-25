import { render, type ComponentChildren } from 'preact';
import { useLayoutEffect } from 'preact/hooks';

/** Shows its children inside another element. preact/compat has this too, but loading it turns
 *  every onChange of a text field into "on each keystroke", in the whole app. */
export function Portal({ host, children }: { host: Element; children: ComponentChildren }) {
  useLayoutEffect(() => render(children, host));
  useLayoutEffect(() => () => render(null, host), [host]);
  return null;
}
