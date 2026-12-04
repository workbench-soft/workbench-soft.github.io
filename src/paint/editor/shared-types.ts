import type { SharedEditorBindingPorts } from '../engine/shared-editor-binding-types';
import type { DocumentSnapshot, LocalSnapshot } from './types';
export type EditorSharedPorts = SharedEditorBindingPorts<LocalSnapshot, DocumentSnapshot>;
