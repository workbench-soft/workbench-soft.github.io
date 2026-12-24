import { ActionMenu, Button, Checkbox, ContextMenu, Progress, Toolbar } from '@workbench-soft/catalog-web-ui';
import { useRef, useState } from 'react';
import type { ExampleProps } from './types';

export function MenuExample({ labels, variant, dir }: ExampleProps) {
  const [result, setResult] = useState('');
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const items = [
    { id: 'save', label: labels.save, onSelect: () => setResult(labels.saved) },
    { id: 'retry', label: labels.retry, disabled: true, onSelect: () => setResult(labels.retry) },
    { id: 'cancel', label: labels.cancel, onSelect: () => setResult(labels.cancel) },
  ];
  return (
    <div ref={setContainer}>
      {variant === 'context' ? (
        <ContextMenu dir={dir} label={labels.moreActions} items={items} portalContainer={container}>
          <Button variant="secondary">{labels.demo}</Button>
        </ContextMenu>
      ) : (
        <ActionMenu dir={dir} label={labels.open} items={items} portalContainer={container} />
      )}
      <output>{result}</output>
    </div>
  );
}

export function ToolbarExample({ labels, variant, dir }: ExampleProps) {
  const [result, setResult] = useState('');
  const [selected, setSelected] = useState(true);
  const content = useRef<HTMLDivElement>(null);
  const commands = [
    { id: 'save', label: labels.save, required: true },
    { id: 'favorite', label: labels.favorite },
    { id: 'confirm', label: labels.confirm },
    { id: 'retry', label: labels.retry },
    { id: 'cancel', label: labels.cancel },
  ];
  const shared = {
    dir,
    label: labels.demo,
    overflowLabel: labels.moreActions,
    actions: commands.map((command) => ({ ...command, onSelect: () => setResult(command.label) })),
  };
  const dismiss = () => {
    setSelected(false);
    content.current?.querySelector('input')?.focus();
  };
  return (
    <div className="catalog-preview-wide">
      {variant === 'contextual' ? (
        <>
          <div ref={content}>
            <Checkbox label={labels.optionA} checked={selected} onCheckedChange={setSelected} />
          </div>
          {selected && (
            <Toolbar
              {...shared}
              variant="contextual"
              status={labels.selected}
              dismissLabel={labels.clearSelection}
              onDismiss={dismiss}
            />
          )}
        </>
      ) : (
        <Toolbar {...shared} />
      )}
      <output>{result}</output>
    </div>
  );
}

export function ProgressExample({ labels, variant }: ExampleProps) {
  return <Progress label={labels.loading} value={variant === 'determinate' ? 42 : null} />;
}
