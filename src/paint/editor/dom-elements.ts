import type { ActionElements } from './dom-action-elements.js';
import type { FieldElements } from './dom-field-elements.js';
import type { ContentElements } from './dom-content-elements.js';
import type { SurfaceElements } from './dom-surface-elements.js';

export type EditorElements = ActionElements & FieldElements & ContentElements & SurfaceElements;

export type EditorElementLookup = <K extends keyof EditorElements>(id: K) => EditorElements[K] | null;
