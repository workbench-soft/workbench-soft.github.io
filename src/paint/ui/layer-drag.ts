import type { DragEvent } from 'react';
import type { LayerActions } from './layer-types';

export function createLayerDrag(actions: LayerActions) {
  let dragged: number | null = null;
  let target: HTMLDivElement | null = null;
  function clearTarget() {
    if (target) delete target.dataset.drop;
    target = null;
  }
  function reset() {
    dragged = null;
    clearTarget();
  }
  return {
    start(id: number, event: DragEvent<HTMLDivElement>) {
      reset();
      if (actions.busy()) return event.preventDefault();
      dragged = id;
      event.dataTransfer.setData('text/plain', String(id));
      event.dataTransfer.effectAllowed = 'move';
    },
    over(id: number, event: DragEvent<HTMLDivElement>) {
      if (dragged === null || dragged === id || actions.busy()) {
        clearTarget();
        return;
      }
      event.preventDefault();
      if (target !== event.currentTarget) {
        clearTarget();
        target = event.currentTarget;
        target.dataset.drop = 'true';
      }
    },
    leave(event: DragEvent<HTMLDivElement>) {
      if (target !== event.currentTarget) return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      clearTarget();
    },
    end() {
      reset();
    },
    drop(id: number, event: DragEvent<HTMLDivElement>) {
      const from = dragged;
      reset();
      if (from === null || actions.busy()) return;
      event.preventDefault();
      if (from !== id) actions.move(from, id);
    },
  };
}

export type LayerDrag = ReturnType<typeof createLayerDrag>;
