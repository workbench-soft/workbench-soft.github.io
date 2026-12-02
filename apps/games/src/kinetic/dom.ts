export const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const text = (id: string, value: string) => {
  const node = el(id);
  if (node.textContent !== value) node.textContent = value;
};
