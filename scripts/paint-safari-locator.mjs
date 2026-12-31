import { setTimeout as delay } from 'node:timers/promises';
import { alignedBox } from './paint-safari-input.mjs';
import { tapPoint } from './paint-safari-tap.mjs';
const elementKey = 'element-6066-11e4-a52e-4f735466cecf';

/** Runs in the page: follows the steps of a locator to the elements it stands for. */
function find(steps) {
  const roles = {
    dialog: '[role=dialog], dialog',
    button: 'button, [role=button]',
    textbox: 'textarea, input:not([type]), input[type=text]',
    spinbutton: 'input[type=number]',
    combobox: 'select',
    application: '[role=application]',
    field: 'input, select, textarea',
  };
  const titled = (node) => document.getElementById(node.getAttribute('aria-labelledby'))?.textContent;
  const name = (node) => (node.ariaLabel ?? titled(node) ?? node.labels?.[0]?.innerText ?? node.textContent).trim();
  let found = [document];
  for (const { css, role, title, exact, text } of steps) {
    if (css ?? role) found = found.flatMap((root) => [...root.querySelectorAll(css ?? roles[role])]);
    if (text) found = found.filter((node) => node.textContent.includes(text));
    if (title) found = found.filter((node) => (exact ? name(node) === title : name(node).includes(title)));
  }
  return found;
}

/** The part of a Playwright locator that the pixel checks of Paint use, over WebDriver. */
export function locate(page, steps) {
  const label = JSON.stringify(steps);
  const read = (work, ...args) => page.call(`(steps, args) => (${work})((${find})(steps)[0], ...args)`, steps, args);
  const until = async (state, timeout = 30_000) => {
    for (const end = Date.now() + timeout; Date.now() < end; await delay(50)) if (await read(state)) return;
    throw new Error(`${label} did not reach ${state}`);
  };
  const ready = () => until((node) => !!node?.checkVisibility() && !node.disabled);
  const click = async (retry = true) => {
    await ready();
    if (page.tap) return page.tap(await read(tapPoint));
    const script = `const [node] = (${find})(arguments[0]); node.scrollIntoView({ block: 'nearest' }); return node;`;
    const node = await page.session.post('/execute/sync', { script, args: [steps] });
    try {
      await page.session.post(`/element/${node[elementKey]}/click`);
    } catch (error) {
      // A refreshed list can replace a row before WebDriver dispatches the click.
      if (retry && error.message.includes(': stale element reference.')) return click(false);
      throw error;
    }
  };
  const setChecked = async (on) => {
    await ready();
    if ((await read((node) => node.checked)) !== on) await click();
  };
  const states = {
    visible: (node) => !!node?.checkVisibility(),
    hidden: (node) => !node?.checkVisibility(),
    attached: (node) => !!node,
    detached: (node) => !node,
  };
  const write = (node, value, prototype) => {
    node.focus();
    Object.getOwnPropertyDescriptor(window[prototype].prototype, 'value').set.call(node, value);
    for (const type of ['input', 'change']) node.dispatchEvent(new Event(type, { bubbles: true }));
  };
  return {
    click,
    setChecked,
    check: () => setChecked(true),
    uncheck: () => setChecked(false),
    async fill(value) {
      await ready();
      const tag = await read((node) => node.tagName);
      await read(write, value, tag === 'TEXTAREA' ? 'HTMLTextAreaElement' : 'HTMLInputElement');
    },
    selectOption: async (value) => (await ready(), read(write, value, 'HTMLSelectElement')),
    focus: () => read((node) => node.focus()),
    blur: () => read((node) => node.blur()),
    evaluate: async (work, arg) => (await until(states.attached), read(work, arg)),
    textContent: async () => (await until(states.attached), read((node) => node.textContent)),
    inputValue: async () => (await ready(), read((node) => node.value)),
    getAttribute: (key) => read((node, key) => node.getAttribute(key), key),
    isEnabled: () => read((node) => !node.disabled),
    isDisabled: () => read((node) => node.disabled),
    isVisible: () => read(states.visible),
    boundingBox: () => read(alignedBox),
    waitFor: ({ state = 'visible', timeout } = {}) => until(states[state], timeout),
    setInputFiles: ({ name, mimeType, buffer }) => read(chooseFile, name, mimeType, buffer.toString('base64')),
    locator: (css, { hasText } = {}) => locate(page, [...steps, { css, text: hasText }]),
    getByLabel: (name) => locate(page, [...steps, { role: 'field', title: name }]),
    getByRole: (role, { name, exact } = {}) => locate(page, [...steps, { role, title: name, exact }]),
  };
}

/** A script can't open the file picker, so the page gets the file the way the picker hands it over. */
function chooseFile(node, name, type, base64) {
  const files = new DataTransfer();
  files.items.add(new File([Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))], name, { type }));
  node.files = files.files;
  for (const event of ['input', 'change']) node.dispatchEvent(new Event(event, { bubbles: true }));
}
