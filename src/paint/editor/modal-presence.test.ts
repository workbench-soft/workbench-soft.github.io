import { expect, it } from 'vitest';
import { getPaintPort } from '../../../public/paint/modules/paint-port-registry.js';
import type { ModalPresencePort } from '../ui/modal-presence-types';
import { modalIsOpen, publishModalPresence } from './modal-presence';

it('reports a modal until every open one has left', () => {
  const target = new EventTarget();
  publishModalPresence(target);
  const { enter } = getPaintPort<ModalPresencePort>(target, 'modal-presence')!;
  expect(modalIsOpen()).toBe(false);
  const leaveFirst = enter();
  const leaveSecond = enter();
  leaveFirst();
  leaveFirst();
  expect(modalIsOpen()).toBe(true);
  leaveSecond();
  expect(modalIsOpen()).toBe(false);
});
