import type { EditorElements } from './dom-elements.js';

export function $<K extends keyof EditorElements>(id: K): EditorElements[K] | null;
export function $(id: string): HTMLElement | null;
export function $(id: string) {
  return document.getElementById(id);
}

type ElementClass<T extends HTMLElement> = { new (): T };

export function optionalElement<T extends HTMLElement>(id: string, type: ElementClass<T>): T | null {
  const element = document.getElementById(id);
  if (element !== null && !(element instanceof type)) throw new Error(`Invalid editor element: ${id}`);
  return element;
}

export function requiredElement<T extends HTMLElement>(id: string, type: ElementClass<T>): T {
  const element = optionalElement(id, type);
  if (!element) throw new Error(`Missing editor element: ${id}`);
  return element;
}

export function context2D(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) {
  const context = canvas.getContext('2d', options);
  if (!context) throw new Error('A two-dimensional canvas is required to edit this image.');
  return context;
}
