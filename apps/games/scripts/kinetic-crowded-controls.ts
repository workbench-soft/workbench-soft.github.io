import type { Locator } from 'playwright';

/** Problems with touch size, spacing or width of every control shown in the area. */
export function crowdedIn(area: Locator) {
  return area.evaluate((panel) => {
    const nodes = [...panel.querySelectorAll('button, select, summary, input')].filter((node) =>
      node.checkVisibility(),
    );
    const boxes = nodes.map((node) => {
      const target = node.matches('[type=radio], [type=checkbox]') ? node.closest('label')! : node;
      return { name: target.textContent!.slice(0, 30), box: target.getBoundingClientRect() };
    });
    const problems: string[] = [];
    for (const [index, { name, box }] of boxes.entries()) {
      if (box.width < 43.5 || box.height < 43.5) problems.push(`${name} is ${box.width}×${box.height}`);
      if (box.left < -0.5 || box.right > innerWidth + 0.5) problems.push(name + ' leaves the screen');
      for (const other of boxes.slice(index + 1)) {
        const x = Math.max(box.left, other.box.left) - Math.min(box.right, other.box.right);
        const y = Math.max(box.top, other.box.top) - Math.min(box.bottom, other.box.bottom);
        if (Math.max(x, y) < 7.5) problems.push(`${name} to ${other.name}: ${Math.max(x, y)}`);
      }
    }
    if (panel.scrollWidth > panel.clientWidth) problems.push('The area scrolls sideways');
    return problems;
  });
}
