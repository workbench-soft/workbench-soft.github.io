/** The same actions for a browser of this PC and for the tab on the phone. Both only run code in the page. */
export const press = (device, name) =>
  device.until((wanted) => {
    const visible = [...document.querySelectorAll('button, summary')].filter((control) => control.checkVisibility());
    const named = visible.filter((control) => (control.getAttribute('aria-label') ?? control.textContent).trim() === wanted);
    const button = named.findLast((control) => !control.disabled);
    button?.click();
    return !!button;
  }, `the button ${name}`, name); // prettier-ignore

/** Types into a field the way React expects it: through the setter of the browser and an input event. */
export const fill = (device, label, value) =>
  device.until(({ wanted, text }) => {
      const fields = [...document.querySelectorAll('[role=dialog] :is(input, textarea), dialog[open] :is(input, textarea), #color, #size, #opacity')];
      const field = fields.findLast((input) => {
        const names = [input.id, input.getAttribute('aria-label'), ...[...(input.labels ?? [])].map((item) => item.textContent.trim())];
        return input.checkVisibility() && names.some((name) => name?.startsWith(wanted));
      });
      if (!field || field.disabled) return false;
      const { set } = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value');
      set.call(field, text);
      for (const type of ['input', 'change']) field.dispatchEvent(new Event(type, { bubbles: true }));
      field.blur();
      return true;
    }, `the field ${label}`, { wanted: label, text: String(value) }); // prettier-ignore

export const consent = (device) =>
  device.until(() => {
    const box = [...document.querySelectorAll('[role=dialog] [type=checkbox]')].find((item) => item.checkVisibility());
    if (box && !box.checked) box.click();
    return !!box?.checked;
  }, 'the consent box');

export const closed = (device) =>
  device.until(
    () => ![...document.querySelectorAll('[role=dialog]:not([popover])')].some((item) => item.checkVisibility()),
    'a closed dialog',
  );

/** Saved means: this device is connected and the room service has confirmed each change. */
export const saved = async (device) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  await device.until(() => {
    const text = document.querySelector('details.shared-project')?.textContent ?? '';
    return text.includes('Connected') && text.includes('Server save confirmed.');
  }, 'a save confirmed by the room service');
};

export const sharedText = (device) =>
  device.evaluate(() => document.querySelector('details.shared-project')?.textContent ?? '');

export const picture = (device) =>
  device.evaluate(async () => {
    const canvas = document.querySelector('#image');
    const { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return `${width}x${height} ${Array.from(hash, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  });

/** Both devices show the same picture, with each pixel equal. */
export async function same(first, second, label) {
  let shown;
  for (const end = Date.now() + 40_000; Date.now() < end; await new Promise((resolve) => setTimeout(resolve, 300))) {
    shown = [await picture(first), await picture(second)];
    if (shown[0] === shown[1]) return shown[0];
  }
  throw new Error(`${label}: the devices differ, ${shown.join(' and ')}`);
}
