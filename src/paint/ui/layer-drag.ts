import type { DragEvent } from 'react';
import type { LayerActions } from './layer-types';

export function createLayerDrag(actions: LayerActions) {
  let dragged: number | null = null;
  return {
    start(id: number, event: DragEvent<HTMLDivElement>) {
      if (actions.busy()) return event.preventDefault();
      dragged = id;
      event.dataTransfer.setData('text/plain', String(id));
      event.dataTransfer.effectAllowed = 'move';
    },
    over(id: number, event: DragEvent<HTMLDivElement>) {
      if (dragged === null || dragged === id || actions.busy()) return;
      event.preventDefault();
      event.currentTarget.dataset.drop = 'true';
    },
    leave(event: DragEvent<HTMLDivElement>) {
      delete event.currentTarget.dataset.drop;
    },
    end(event: DragEvent<HTMLDivElement>) {
      dragged = null;
      delete event.currentTarget.dataset.drop;
    },
    drop(id: number, event: DragEvent<HTMLDivElement>) {
      delete event.currentTarget.dataset.drop;
      if (dragged === null || actions.busy()) return;
      event.preventDefault();
      const from = dragged;
      dragged = null;
      if (from !== id) actions.move(from, id);
    },
  };
}

export type LayerDrag = ReturnType<typeof createLayerDrag>;
