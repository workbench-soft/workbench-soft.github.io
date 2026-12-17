// Read-only DOM queries for accessibility interaction tests. They never act on the page, so the
// shared coverage checker can follow them from beforeEach setup.

/**
 * The first element matched by the XPath `path` whose text contains `text`, or null. The default
 * path is every element under the body. `text` must not hold a double quote.
 */
export function shown(text: string, path = '//body//*'): Node | null {
  return document.evaluate(`${path}[contains(., "${text}")]`, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE)
    .singleNodeValue;
}

/** The first button whose trimmed text equals `label`. */
export function buttonNamed(label: string): HTMLButtonElement | undefined {
  return Array.from(document.querySelectorAll('button')).find((item) => item.textContent?.trim() === label);
}
