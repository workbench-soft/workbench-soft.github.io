import type { AxeResults } from 'axe-core';
import type { Page } from 'playwright';

export async function contrastGeometry(page: Page, result: AxeResults) {
  const selectors = [
    ...new Set(
      [...result.violations, ...result.incomplete]
        .filter((rule) => rule.id === 'color-contrast')
        .flatMap((rule) => rule.nodes)
        .flatMap((node) => (node.target.length === 1 && typeof node.target[0] === 'string' ? [node.target[0]] : [])),
    ),
  ];
  return page.evaluate((targets) => {
    const properties = [
      'display',
      'position',
      'z-index',
      'overflow-x',
      'overflow-y',
      'opacity',
      'color',
      'background-color',
      'background-image',
      'background-clip',
      'mix-blend-mode',
      'filter',
      'backdrop-filter',
      'clip-path',
      'mask-image',
      'transform',
      'translate',
      'scale',
      'rotate',
      'zoom',
      'border-radius',
      'padding',
      'outline',
      'box-shadow',
    ];
    const rect = (value: DOMRect) => ({ x: value.x, y: value.y, width: value.width, height: value.height });
    const inspect = (element: Element) => {
      const style = getComputedStyle(element);
      return {
        tag: element.tagName,
        id: element.id,
        class: element.getAttribute('class'),
        rect: rect(element.getBoundingClientRect()),
        scroll: [element.scrollLeft, element.scrollTop, element.scrollWidth, element.scrollHeight],
        styles: Object.fromEntries(properties.map((name) => [name, style.getPropertyValue(name)])),
        pseudo: ['::before', '::after'].map((name) => {
          const pseudo = getComputedStyle(element, name);
          return Object.fromEntries(
            ['content', 'display', 'position', 'opacity', 'background', 'z-index'].map((property) => [
              property,
              pseudo.getPropertyValue(property),
            ]),
          );
        }),
      };
    };
    return {
      url: location.href,
      viewport: [innerWidth, innerHeight],
      scroll: [scrollX, scrollY],
      targets: targets.map((selector) => {
        const element = document.querySelector(selector);
        if (!element) return { selector, missing: true };
        const ancestors = [];
        for (let current: Element | null = element; current; current = current.parentElement) {
          ancestors.push(inspect(current));
        }
        const textRects = Array.from(element.childNodes).flatMap((node) => {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return [];
          const range = document.createRange();
          range.selectNodeContents(node);
          return Array.from(range.getClientRects()).map(rect);
        });
        return { selector, textRects, ancestors };
      }),
    };
  }, selectors);
}
