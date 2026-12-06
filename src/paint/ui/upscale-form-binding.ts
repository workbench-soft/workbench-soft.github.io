// Preserve the engine's existing callbacks without rerunning initialization.
export function bindUpscaleForm(source: HTMLElement, destination: HTMLElement, titleId = 'upscaleTitle') {
  const old = new Map([source, ...source.querySelectorAll<HTMLElement>('[id]')].map((node) => [node.id, node]));
  old.delete(titleId);
  const fields = Array.from(destination.querySelectorAll<HTMLElement>('[id]'));
  if (old.size !== fields.length || fields.some((field) => !old.has(field.id))) return false;
  for (const field of fields) {
    const previous = old.get(field.id)!;
    field.onclick = previous.onclick;
    field.oninput = previous.oninput;
    field.onchange = previous.onchange;
    field.onsubmit = previous.onsubmit;
  }
  return true;
}
