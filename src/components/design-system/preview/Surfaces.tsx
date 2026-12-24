import {
  Button,
  Panel,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverHeading,
  PopoverTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@workbench-soft/catalog-web-ui';
import { useState } from 'react';
import type { ExampleProps } from './types';

export function PopoverExample({ labels, variant, dir }: ExampleProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const interactive = variant === 'interactive';
  return (
    <div ref={setContainer}>
      <Popover>
        <PopoverTrigger asChild>
          <Button>{labels.open}</Button>
        </PopoverTrigger>
        <PopoverContent
          aria-label={labels.demo}
          dir={dir}
          variant={interactive ? 'interactive' : 'information'}
          portalContainer={container}
        >
          <PopoverHeading>{labels.demo}</PopoverHeading>
          <p>{labels.info}</p>
          {interactive && (
            <PopoverClose asChild>
              <Button variant="quiet">{labels.close}</Button>
            </PopoverClose>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function SheetExample({ labels, variant, dir }: ExampleProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setContainer}>
      <Sheet>
        <SheetTrigger asChild>
          <Button>{labels.open}</Button>
        </SheetTrigger>
        <SheetContent
          dir={dir}
          side="end"
          variant={variant === 'expanded' ? 'expanded' : 'routine'}
          portalContainer={container}
        >
          <SheetHeader>
            <SheetTitle>{labels.demo}</SheetTitle>
            <SheetDescription>{labels.warning}</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="quiet">{labels.close}</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function PanelExample({ labels, variant }: ExampleProps) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="catalog-preview-wide">
      <Panel
        title={labels.demo}
        expandLabel={labels.showDetails}
        collapseLabel={labels.hideDetails}
        description={labels.warning}
        variant={variant === 'collapsible' ? 'collapsible' : 'docked'}
        actions={
          <Button variant="quiet" onClick={() => setSaved(true)}>
            {labels.save}
          </Button>
        }
      >
        <p>{labels.info}</p>
        <output>{saved ? labels.saved : ''}</output>
      </Panel>
    </div>
  );
}
