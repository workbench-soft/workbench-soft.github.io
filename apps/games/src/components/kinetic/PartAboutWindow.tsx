import type { ComponentChildren, RefObject } from 'preact';
import type { Kind } from '../../shared/machine.ts';
import { PartAboutPanel } from './PartAboutPanel.tsx';
import { PartExample } from './PartExample.tsx';
import { PartWorksWith } from './PartWorksWith.tsx';

type DetailProps = { kind: Kind; description: ComponentChildren };

/** The moving example, the description and the parts it meets in missions. */
export const PartAboutDetail = ({ kind, description }: DetailProps) => (
  <>
    <PartExample key={kind} kind={kind} />
    {description}
    <PartWorksWith kind={kind} />
  </>
);

type WindowProps = DetailProps & {
  trigger: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  children?: ComponentChildren;
};

export const PartAboutWindow = ({ kind, description, trigger, onClose, children }: WindowProps) => (
  <PartAboutPanel kind={kind} trigger={trigger} onClose={onClose}>
    <PartAboutDetail kind={kind} description={description} />
    {children}
  </PartAboutPanel>
);
