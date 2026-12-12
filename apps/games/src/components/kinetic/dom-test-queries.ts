// Read-only DOM queries for accessibility interaction tests. They never act on the page, so the
// shared coverage checker can follow them from beforeEach setup.

/** The first element under the body whose text contains `text`, or null. `text` must not hold a double quote. */
export function shown(text: string): Node | null {
  return document.evaluate(
    `//body//*[contains(., "${text}")]`,
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
  ).singleNodeValue;
}

/** The first button whose trimmed text equals `label`. */
export function buttonNamed(label: string): HTMLButtonElement | undefined {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}
